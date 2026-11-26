/**
 * v3.0 Cinematic Analog-Horror Post-Processing Shader:
 * - Crisp HD optical contrast & 4-tap specular highlight bloom (IR eye-shine, CRTs, neon, fryer coils)
 * - Listening-Mode ('LAUSCHEN') focused tunnel vignette & sensory sharpening
 * - Storm lightning exterior reflection flash
 * - Subtle optical lens chroma & optional VHS tracking/CRT scanlines
 * - 4 Selectable Cosmetic VHS Shader Themes (0 Standard, 1 Camcorder '98 Green, 2 Bleach Bypass, 3 PSX Dither)
 */
export function createPostEffects() {
  return {
    uPixelH: { value: 720.0 },
    uTime: { value: 0 },
    uCctv: { value: 0 },
    uStatic: { value: 0 },
    uBlackout: { value: 0 },
    uShock: { value: 0 },
    uQuake: { value: 0 },
    uFlicker: { value: 1 },
    uCrtStrength: { value: 0.55 },
    uMonitorFlash: { value: 0 },
    uRetro: { value: 1.0 },
    uHeat: { value: 0 },
    uSteam: { value: 0 },
    uIrFlash: { value: 0 },
    uLowPower: { value: 0 },
    uFlashlight: { value: 0 },
    uVhsTheme: { value: 0 },
    uListen: { value: 0 },
    uLightning: { value: 0 },
  };
}

export const postFragment = `#version 300 es
      precision highp float;
      out vec4 result;
      uniform sampler2D tDiffuse;
      uniform float uPixelH;
      uniform float uTime;
      uniform float uCctv;
      uniform float uStatic;
      uniform float uBlackout;
      uniform float uShock;
      uniform float uQuake;
      uniform float uFlicker;
      uniform float uCrtStrength;
      uniform float uMonitorFlash;
      uniform float uRetro;
      uniform float uHeat;
      uniform float uSteam;
      uniform float uIrFlash;
      uniform float uLowPower;
      uniform float uFlashlight;
      uniform float uVhsTheme;
      uniform float uListen;
      uniform float uLightning;
      in vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        vec2 uv = vUv;

        // Subtle CRT barrel curvature (stronger on CCTV monitor)
        float curve = (uCctv * 0.018 + uRetro * 0.004) * max(0.25, uCrtStrength);
        if (curve > 0.0005) {
          vec2 c = uv * 2.0 - 1.0;
          uv += c * dot(c, c) * curve;
        }

        // VHS tape tracking band on CCTV + quake/shock horizontal tear
        float trackPos = fract(uTime * 0.13);
        float trackBand = smoothstep(0.028, 0.0, abs(uv.y - trackPos)) * max(uCctv * 0.85, uStatic * 0.6);
        float tear = (hash(vec2(floor(uv.y * 72.0), floor(uTime * 30.0))) - 0.5);
        uv.x += tear * (uQuake * 0.0065 + uStatic * 0.018 + trackBand * 0.009);

        // Thermal heat shimmer
        if (uHeat > 0.02) {
          float wave = sin(uv.y * 42.0 - uTime * 7.2) * cos(uv.x * 22.0 + uTime * 4.4);
          uv.x += wave * uHeat * 0.0032;
        }

        // Crisp optical radial chromatic aberration (only noticeable at edges, CCTV, or shock)
        vec2 d = vUv - 0.5;
        float distEdge = length(d);
        float ca = (0.00045 + distEdge * 0.0012 + uShock * 0.0085 + uCctv * 0.0020);
        vec3 centerSample = texture(tDiffuse, clamp(uv, 0.001, 0.999)).rgb;
        float rChan = texture(tDiffuse, clamp(uv + vec2(ca, 0.0), 0.001, 0.999)).r;
        float bChan = texture(tDiffuse, clamp(uv - vec2(ca, 0.0), 0.001, 0.999)).b;
        vec3 col = vec3(mix(centerSample.r, rChan, 0.55), centerSample.g, mix(centerSample.b, bChan, 0.55));

        // 4-tap soft highlight bloom (gives eerie halo to IR eye-shine, CRTs, neon, & emergency LEDs)
        vec2 bOff = vec2(0.0032, 0.0052);
        vec3 bloomSum = (
          texture(tDiffuse, clamp(uv + bOff, 0.001, 0.999)).rgb +
          texture(tDiffuse, clamp(uv - bOff, 0.001, 0.999)).rgb +
          texture(tDiffuse, clamp(uv + vec2(bOff.x, -bOff.y), 0.001, 0.999)).rgb +
          texture(tDiffuse, clamp(uv + vec2(-bOff.x, bOff.y), 0.001, 0.999)).rgb
        ) * 0.25;
        vec3 bright = max(bloomSum - vec3(0.70), vec3(0.0));
        col += bright * (0.40 + uCctv * 0.20 + uIrFlash * 0.42);

        // Realistic Tactical Flashlight hotspot & secondary lens halo
        if (uFlashlight > 0.01) {
          vec2 fc = d * vec2(1.42, 1.0);
          float rad = length(fc);
          float core = smoothstep(0.46, 0.04, rad);
          float ring = smoothstep(0.56, 0.44, rad) * smoothstep(0.34, 0.44, rad);
          col *= mix(0.86, 1.14, core * uFlashlight);
          col += vec3(0.032, 0.038, 0.048) * ring * uFlashlight;
        }

        // Subtle cool blue-white storm lightning ambient bounce
        if (uLightning > 0.01) {
          col += vec3(0.11, 0.14, 0.20) * uLightning * (0.35 + 0.65 * distEdge);
        }

        // Cold horror color grade (deep shadows, sickly fluorescent mids, warm amber highlights)
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(vec3(lum), col, 0.92);
        col = col * vec3(0.98, 1.01, 1.04) - vec3(0.006, 0.004, 0.002);
        col = max(col, vec3(0.0));

        // Office flicker & Blackout
        col *= mix(1.0, uFlicker, 0.34);
        col *= (1.0 - uBlackout);

        // Cosmetic VHS Theme Grading
        if (uVhsTheme > 0.5 && uVhsTheme < 1.5) {
          float l2 = dot(col, vec3(0.299, 0.587, 0.114));
          col = mix(col * 0.32, vec3(l2 * 0.44, l2 * 1.14, l2 * 0.60), 0.78);
        } else if (uVhsTheme >= 1.5 && uVhsTheme < 2.5) {
          float l2 = dot(col, vec3(0.299, 0.587, 0.114));
          vec3 desat = mix(vec3(l2), col, 0.30);
          col = clamp((desat - 0.10) * 1.24 + vec3(0.01, 0.02, 0.038), 0.0, 1.0);
        } else if (uVhsTheme >= 2.5) {
          vec2 pix = floor(vUv * min(uPixelH, 420.0) * 0.5);
          float bayer = fract(dot(mod(pix, 2.0), vec2(0.5, 0.25)));
          col = floor(col * 24.0 + bayer - 0.35) / 24.0;
        }

        // CCTV Night-Vision Phosphor + Clean Source-Quantized Scanlines + IR Strobe
        if (uCctv > 0.5) {
          float cLum = dot(col, vec3(0.28, 0.60, 0.12));
          vec3 tint = mix(col * 0.55, vec3(cLum * 0.72, cLum * 1.04, cLum * 0.88), 0.76);
          float cScan = mod(floor(vUv.y * min(uPixelH, 540.0) * 0.5), 2.0);
          col = tint * (1.0 - 0.14 * uCrtStrength * cScan) + vec3(0.06, 0.09, 0.07) * trackBand;
          if (uIrFlash > 0.01) {
            col += vec3(0.42, 0.96, 0.84) * uIrFlash * 0.62;
          }
        } else if (uCrtStrength > 0.01) {
          float scan = mod(floor(vUv.y * min(uPixelH, 600.0)), 2.0);
          col *= 1.0 - 0.038 * uCrtStrength * scan;
        }

        // Steam condensation mist
        if (uSteam > 0.01) {
          float mistMask = smoothstep(0.16, 0.74, length(d * vec2(1.12, 1.24)));
          float swirl = 0.5 + 0.5 * sin(vUv.x * 8.5 + uTime * 1.5) * cos(vUv.y * 6.5 - uTime * 1.1);
          vec3 mistColor = uCctv > 0.5 ? vec3(0.42, 0.62, 0.58) : vec3(0.62, 0.60, 0.56);
          col = mix(col, mistColor, clamp(uSteam * mistMask * (0.26 + swirl * 0.22), 0.0, 0.52));
        }

        // Low-Power / Breaker-Tripped emergency red edge pulse
        float edgeFactor = smoothstep(0.24, 0.78, length(d * vec2(1.18, 1.12)));
        if (uLowPower > 0.01) {
          float pulse = 0.5 + 0.5 * sin(uTime * 5.2);
          col += vec3(0.32, 0.018, 0.028) * edgeFactor * uLowPower * (0.35 + 0.65 * pulse);
        }

        // Fine photographic film grain (sharp HD grain in office, coarser snow on CCTV)
        vec2 grainGrid = uCctv > 0.5 ? vec2(440.0, 248.0) : vec2(840.0, 472.0);
        float snow = hash(floor(vUv * grainGrid) + fract(uTime * 17.3));
        float grainAmt = (0.018 + uCctv * 0.048) * max(0.35, uCrtStrength);
        col += vec3((snow - 0.5) * grainAmt);

        if (uStatic > 0.01) {
          float bandMask = step(0.65, hash(vec2(floor(vUv.y * 42.0), floor(uTime * 24.0))));
          col = mix(col, vec3(snow * 0.88), clamp(uStatic * (0.44 + bandMask * 0.46), 0.0, 0.94));
        }

        if (uMonitorFlash > 0.01) {
          float distY = abs(vUv.y - 0.5);
          float beam = exp(-distY * (18.0 + (1.0 - uMonitorFlash) * 28.0)) * uMonitorFlash;
          col += vec3(0.55, 0.90, 0.82) * beam * 0.72;
        }

        col += vec3(0.34, 0.02, 0.03) * uShock * 0.48;

        // Deep atmospheric chiaroscuro vignette + Listening-Mode ('LAUSCHEN') focused tunnel
        float vigOuter = mix(0.92, 0.74, uListen);
        float vigInner = mix(0.24, 0.14, uListen);
        float vig = smoothstep(vigOuter, vigInner, length(d * vec2(1.24, 1.16)));
        col *= mix(mix(0.14, 0.05, uListen), 1.0, vig);

        result = vec4(clamp(col, 0.0, 1.0), 1.0);
      }
`;
