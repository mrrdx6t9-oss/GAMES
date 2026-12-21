import * as T from 'three'
import { makeCar, paints, texture } from '../src/car.js'
// Bake the original coupe for machines without a WebGL2 context.
async function bake() {
  const tex = await new T.TextureLoader().loadAsync('../public/sky.jpg')
  tex.mapping = T.EquirectangularReflectionMapping
  tex.colorSpace = T.SRGBColorSpace
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  renderer.setSize(640, 360)
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(27, 16 / 9, 0.1, 50)
  const sun = new T.DirectionalLight(0xffe9bd, 2.95)
  sun.position.set(-42, 50, 32)
  scene.add(sun, new T.HemisphereLight(0xfffff8, 0xe1bfbc, 1.5))
  const hero = makeCar(tex, paints[0])
  scene.add(hero.root)
  let out = []
  for (let i = 0; i < 6; i++) {
    hero.paint.color.set(paints[i])
    for (let menu of [false, true]) {
      if (menu) {
        cam.position.set(4.1, 1.99, 4.93)
        cam.fov = 27
      } else {
        cam.position.set(0, 2.29, 7.4)
        cam.fov = 23
      }
      cam.lookAt(0, 0.56, 0)
      cam.updateProjectionMatrix()
      renderer.render(scene, cam)
      out.push(renderer.domElement.toDataURL('image/webp', 0.92))
    }
  }
  window.framesOut = out
}
bake()
