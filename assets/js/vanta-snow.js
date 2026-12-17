/* Original snowfall effect using Vanta's MIT-licensed rendering lifecycle and Three.js. */
import VantaBase, { VANTA } from '../vendor/vanta/_base.js';

export function createSnow(el, THREE) {
  class Snow extends VantaBase {
    // This fixed viewport layer is always onscreen while running. Do not
    // read document geometry every animation frame.
    isOnScreen() { return !document.hidden; }
    onInit() {
      const count = Math.min(140, Math.max(50, Math.round(this.width * this.height / 13000)));
      const positions = new Float32Array(count * 3);
      const seeds = new Float32Array(count * 3);
      for (let i=0;i<count;i++) {
        positions.set([Math.random()*2-1,Math.random()*2-1,0],i*3);
        seeds.set([Math.random(),Math.random(),Math.random()],i*3);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions,3));
      geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds,3));
      this.snowUniforms = {time:{value:0}, dpr:{value:1}, viewportHeight:{value:this.height}};
      const material = new THREE.ShaderMaterial({
        uniforms:this.snowUniforms, transparent:true, depthWrite:false, depthTest:false,
        vertexShader:`
          attribute vec3 aSeed;
          uniform float time;
          uniform float dpr;
          uniform float viewportHeight;
          varying float alpha;
          varying float frost;
          void main(){
            float depth=aSeed.x;
            float fall=(12.0+depth*36.0)*time/max(viewportHeight,1.0)*2.0;
            float y=mod(position.y+1.08-fall,2.16)-1.08;
            float x=mod(position.x+1.08+sin(time*(0.22+aSeed.y*0.3)+aSeed.z*6.28)*(0.018+depth*0.04)+time*0.009,2.16)-1.08;
            gl_Position=vec4(x,y,0.0,1.0);
            gl_PointSize=(1.4+depth*4.0)*dpr;
            alpha=0.20+depth*0.56;
            frost=depth;
          }
        `,
        fragmentShader:`
          varying float alpha;
          varying float frost;
          void main(){
            float dist=length(gl_PointCoord-vec2(0.5));
            float opacity=(1.0-smoothstep(0.16,0.5,dist))*alpha;
            gl_FragColor=vec4(1.0,0.98,0.94,opacity);
          }
        `
      });
      this.camera=new THREE.Camera();
      const cloud=new THREE.Points(geometry,material);
      cloud.frustumCulled=false;
      this.scene.add(cloud);
      this.renderer.setClearColor(0x000000,0);
    }
    onResize() {
      if (!this.snowUniforms || !this.renderer) return;
      const ratio=Math.min(devicePixelRatio||1,1.35,Math.sqrt(2400000 / Math.max(1,this.width*this.height)));
      this.renderer.setPixelRatio(ratio);
      this.snowUniforms.dpr.value=ratio;
      this.snowUniforms.viewportHeight.value=this.height;
    }
    onUpdate() {
      this.snowUniforms.time.value=this.t/60;
    }
  }
  const effect=VANTA.register('PORTFOLIO_SNOW',Snow)({
    el,THREE,backgroundAlpha:0,backgroundColor:0,
    mouseControls:false,touchControls:false,gyroControls:false,
    minWidth:1,minHeight:1,scale:1,scaleMobile:1
  });
  if (!effect.renderer || !effect.snowUniforms) throw new Error('WebGL snow unavailable');
  return effect;
}
