// Escenari 3D comú per a les sales (renderer, càmera, controls, brillantor suau)
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export function stage(canvas, { bg = 0x05110f, bloom = 0.35, fov = 42 } = {}) {
  const mobile = () => innerWidth <= 820;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile() ? 2 : 1.75));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(fov, innerWidth / innerHeight, 0.05, 200);
  const controls = new OrbitControls(camera, canvas); controls.enableDamping = true;
  // antialiàsing real també amb postprocessat (MSAA a la cadena d'efectes): vores netes, no de serra
  const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: mobile() ? 2 : 4 });
  const composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera));
  const bp = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), bloom, 0.4, 0.9); composer.addPass(bp); composer.addPass(new OutputPass());
  // gradació de color tipus foto: una mica més de contrast i saturació, i vinyeta suau
  const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uC: { value: 1.07 }, uS: { value: 1.12 }, uV: { value: .28 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uC, uS, uV; varying vec2 vUv;
      void main(){ vec4 t = texture2D(tDiffuse, vUv); vec3 c = t.rgb; float l = dot(c, vec3(.2126, .7152, .0722));
        c = mix(vec3(l), c, uS); c = (c - .5) * uC + .5; c = mix(c, c * vec3(1.02, 1., .97), .5);
        vec2 d = vUv - .5; c *= 1. - uV * smoothstep(.25, .85, dot(d, d) * 2.2); gl_FragColor = vec4(clamp(c, 0., 1.), t.a); }` });
  composer.addPass(grade);
  // en mòbil, la imatge es desplaça cap amunt perquè el panell inferior no tapi l'objecte
  const S = { shiftX: 170, shiftY: 0.17 };
  function layout() {
    camera.aspect = innerWidth / innerHeight;
    if (mobile()) camera.setViewOffset(innerWidth, innerHeight, 0, Math.round(innerHeight * S.shiftY), innerWidth, innerHeight);
    else camera.setViewOffset(innerWidth, innerHeight, S.shiftX, 0, innerWidth, innerHeight);
    camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
    bp.strength = mobile() ? bloom * 0.5 : bloom;
  }
  addEventListener('resize', layout); layout();
  // distància de càmera perquè un objecte de radi r hi càpiga sencer (també en vertical)
  function fitDist(r) {
    const vf = THREE.MathUtils.degToRad(camera.fov) / 2, hf = Math.atan(Math.tan(vf) * camera.aspect);
    return r / Math.sin(Math.min(vf, hf)) * 1.08;
  }
  return { THREE, renderer, scene, camera, controls, composer, layout, fitDist, S, mobile };
}
