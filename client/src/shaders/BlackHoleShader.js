import { Vector2 } from "three";

export const BlackHoleShader = {
  uniforms: {
    uTime: { value: 0 },
    uMouse: { value: new Vector2(0.5, 0.5) },
    uResolution: { value: new Vector2(1, 1) },
    uIntensity: { value: 1.0 },
    uColorAccent: { value: [0.54, 0.17, 0.89] } // Lavender/Purple base
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec2 uMouse;
    uniform vec2 uResolution;
    uniform float uIntensity;
    uniform vec3 uColorAccent;
    varying vec2 vUv;

    void main() {
      vec2 uv = gl_FragCoord.xy / uResolution.xy;
      vec2 mouse = uMouse;
      
      // Aspect ratio correction
      uv.x *= uResolution.x / uResolution.y;
      mouse.x *= uResolution.x / uResolution.y;
      
      // Distance vectors to singularity center
      vec2 dVec = uv - mouse;
      float d = length(dVec);
      
      // Einstein ring gravitational distortion math
      float horizonRadius = 0.08 * uIntensity;
      float distortionRadius = 0.35 * uIntensity;
      
      vec2 uvDistorted = gl_FragCoord.xy / uResolution.xy;
      
      if (d > horizonRadius && d < distortionRadius) {
        float factor = (d - horizonRadius) / (distortionRadius - horizonRadius);
        factor = pow(factor, 2.0); // Smooth lens falloff
        uvDistorted += normalize(dVec) * (1.0 - factor) * 0.06 * uIntensity;
      } else if (d <= horizonRadius) {
        // Event Horizon internal void
        discard;
      }
      
      // Generative deep cosmic noise background inside shader
      float noise = sin(uvDistorted.x * 20.0 + uTime * 0.4) * cos(uvDistorted.y * 20.0 + uTime * 0.4) * 0.2;
      vec3 finalBg = vec3(0.01, 0.005, 0.02) + (uColorAccent * noise * 0.3);
      
      // Subtle accretion disk ring glow around event horizon
      if (d > horizonRadius && d < horizonRadius + 0.04) {
        float glowIntensity = 1.0 - ((d - horizonRadius) / 0.04);
        finalBg += uColorAccent * pow(glowIntensity, 2.5) * 0.7;
      }

      gl_FragColor = vec4(finalBg, 1.0);
    }
  `
};