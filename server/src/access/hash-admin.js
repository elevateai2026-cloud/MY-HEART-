import bcrypt from "bcrypt";
import { validPassword } from "./roles.js";

const secret=process.env.MONI_NEW_ADMIN_CODE;
delete process.env.MONI_NEW_ADMIN_CODE;
if(!validPassword(secret)){
  console.error("Enter a new, unique admin passphrase of at least 12 characters and no more than 72 bytes through a private local prompt.");
  process.exitCode=1;
}else{
  console.log(await bcrypt.hash(secret,12));
}
