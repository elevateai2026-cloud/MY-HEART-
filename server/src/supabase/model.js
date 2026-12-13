import { db, usingSupabase } from "./config.js";

const fields = new Set(["_id","yearId","isActive","parentId","folderId","createdAt","date"]);
const idShape = /^[0-9a-f]{24}$/;
const asJson = x => JSON.parse(JSON.stringify(x));
const scalar = x => typeof x === "object" && x !== null && typeof x.toHexString === "function" ? x.toHexString() : x;

export function compileFilter(collection, filter={}) {
  const params = [collection];
  const where = ["collection=$1"];
  for (const [key,raw] of Object.entries(filter)) {
    if (!fields.has(key)) throw new Error("Unknown filter field");
    const field = key==="_id" ? "id" : `doc->>'${key}'`;
    const value = scalar(raw);
    if (value === null) where.push(`${field} IS NULL`);
    else if (value && typeof value === 'object' && Object.keys(value).length===1 && Array.isArray(value.$in)) {
      if (!value.$in.every(id=>idShape.test(String(scalar(id))))) throw new Error("Invalid ID list");
      params.push(value.$in.map(x=>String(scalar(x))));
      where.push(`${field}=ANY($${params.length}::text[])`);
    } else if (["string","boolean","number"].includes(typeof value)) {
      params.push(String(value));
      where.push(`${field}=$${params.length}`);
    } else throw new Error("Unsupported filter");
  }
  return {where:where.join(" AND "),params};
}
function validate(Model, data) {
  const instance = new Model(data);
  const error = instance.validateSync();
  if(error) throw error;
  return asJson(instance.toObject());
}

export function postgresModel(Model, collection, query=(text,args)=>db().query(text,args)) {
  const wrap = (persisted, populated) => {
    const doc = structuredClone(persisted);
    let base = structuredClone(persisted);
    if (populated) doc.folderId = populated;
    Object.defineProperties(doc,{
      save:{value:async()=>{
        const next = validate(Model,{...doc,...(populated?{folderId:base.folderId}:{}),updatedAt:new Date()});
        // Mongoose does not know about the Supabase-only year scope on historical plans.
        if(collection==="futureplans") next.yearId=base.yearId;
        const r=await query("UPDATE moni_app.documents SET doc=$3::jsonb WHERE collection=$1 AND id=$2 AND doc=$4::jsonb",[collection,base._id,JSON.stringify(next),JSON.stringify(base)]);
        if(r.rowCount!==1) throw new Error("Record changed; retry");
        base=next;
        return doc;
      }},
      deleteOne:{value:async()=>query("DELETE FROM moni_app.documents WHERE collection=$1 AND id=$2 AND doc=$3::jsonb",[collection,base._id,JSON.stringify(base)])},
    });
    return doc;
  };
  class Query {
    constructor(filter, single) { this.filter=filter; this.single=single; this.order="id"; }
    sort(value) {
      const [[key,order],...rest]=Object.entries(value);
      if(rest.length || !["date","createdAt"].includes(key) || ![1,-1].includes(order)) throw new Error("Unsupported sort");
      this.order=`doc->>'${key}' ${order===1?"ASC":"DESC"} NULLS LAST,id`;
      return this;
    }
    lean(){this.isLean=true;return this;}
    populate(key){if(collection!=="fileentries"||key!=="folderId")throw new Error("Unsupported relationship"); this.join=true;return this;}
    async exec(){
      const {where,params}=compileFilter(collection,this.filter);
      const {rows}=await query(`SELECT doc FROM moni_app.documents WHERE ${where} ORDER BY ${this.order}${this.single?" LIMIT 1":""}`,params);
      const result=await Promise.all(rows.map(async({doc})=>{
        if(this.isLean) return doc;
        if(!this.join) return wrap(doc);
        const folder=(await query("SELECT doc FROM moni_app.documents WHERE collection='folders' AND id=$1",[doc.folderId])).rows[0]?.doc;
        return wrap(doc, folder ?? {});
      }));
      return this.single?result[0]??null:result;
    }
    then(resolve,reject){return this.exec().then(resolve,reject);}
  }
  return {
    find:(filter={})=>new Query(filter,false),
    findOne:(filter={})=>new Query(filter,true),
    findById:(id)=>new Query({_id:String(id)},true),
    async create(data) {
      const now=new Date();
      const result=validate(Model,{...data,createdAt:now,updatedAt:now});
      if(collection==="futureplans"){
        if(typeof data.yearId!=="string"||!data.yearId)throw new Error("Mission owner is required");
        result.yearId=data.yearId;
      }
      await query("INSERT INTO moni_app.documents(collection,id,doc) VALUES($1,$2,$3::jsonb)",[collection,result._id,JSON.stringify(result)]);
      return wrap(result);
    },
    async countDocuments(filter) {
      const {where,params}=compileFilter(collection,filter);
      return Number((await query(`SELECT count(*) FROM moni_app.documents WHERE ${where}`,params)).rows[0].count);
    },
    async deleteMany(filter) {
      if(!Object.keys(filter).length) throw new Error("Unscoped delete");
      const {where,params}=compileFilter(collection,filter);
      return query(`DELETE FROM moni_app.documents WHERE ${where}`,params);
    },
    async findOneAndUpdate(filter, updates) {
      const {where,params}=compileFilter(collection,filter);
      params.push(JSON.stringify({...updates,updatedAt:new Date()}));
      const r=await query(`UPDATE moni_app.documents SET doc=doc || $${params.length}::jsonb WHERE ${where} RETURNING doc`,params);
      return r.rows[0]?wrap(r.rows[0].doc):null;
    },
  };
}

export function chooseModel(Model, collection) {
  const adapter=postgresModel(Model,collection);
  return new Proxy(Model,{
    get(target,key,receiver){
      const current=usingSupabase()?adapter:target;
      const v=usingSupabase()?current[key]:Reflect.get(target,key,receiver);
      return typeof v==="function"?v.bind(current):v;
    },
  });
}
