import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import url from '../../../images/team/codewave.glb?url';

/** The rigged team mascot: bones root, chest, head, eye.L, eye.R and a "Blink" morph on the eyes.
 *  The file is meshopt-compressed. A replacement must keep float positions: the outline and intro read them directly. */
export const useMascot = () => useLoader(GLTFLoader, url, (loader) => void (loader as GLTFLoader).setMeshoptDecoder(MeshoptDecoder));
