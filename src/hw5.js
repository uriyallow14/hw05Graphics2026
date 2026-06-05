import {OrbitControls} from './OrbitControls.js'

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
// Set background color
scene.background = new THREE.Color(0x1a1a2e);

// Add lights to the scene
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(5, 20, -20);
scene.add(directionalLight);

// Enable shadows
renderer.shadowMap.enabled = true;
directionalLight.castShadow = true;

function degrees_to_radians(degrees) {
  var pi = Math.PI;
  return degrees * (pi/180);
}

const LANE_WIDTH = 3.5;
const LANE_LENGTH = 60;
const LANE_THICKNESS = 0.2;
const APPROACH_LENGTH = 15;
const MARKING_Y = 0.11;
const BALL_RADIUS = 0.45;

function createLaneSurfaces() {
  const laneGeometry = new THREE.BoxGeometry(LANE_WIDTH, LANE_THICKNESS, LANE_LENGTH);
  const laneMaterial = new THREE.MeshPhongMaterial({
    color: 0xDEB887,
    shininess: 80
  });
  const lane = new THREE.Mesh(laneGeometry, laneMaterial);
  lane.position.set(0, 0, -LANE_LENGTH / 2);
  lane.receiveShadow = true;
  scene.add(lane);

  const approachGeometry = new THREE.BoxGeometry(LANE_WIDTH, LANE_THICKNESS, APPROACH_LENGTH);
  const approachMaterial = new THREE.MeshPhongMaterial({
    color: 0xC19A6B,
    shininess: 40
  });
  const approach = new THREE.Mesh(approachGeometry, approachMaterial);
  approach.position.set(0, 0, APPROACH_LENGTH / 2);
  approach.receiveShadow = true;
  scene.add(approach);

  const gutterGeometry = new THREE.BoxGeometry(0.8, LANE_THICKNESS, LANE_LENGTH);
  const gutterMaterial = new THREE.MeshPhongMaterial({ color: 0x222222 });

  const leftGutter = new THREE.Mesh(gutterGeometry, gutterMaterial);
  leftGutter.position.set(-2.15, -0.1, -LANE_LENGTH / 2);
  leftGutter.receiveShadow = true;
  scene.add(leftGutter);

  const rightGutter = new THREE.Mesh(gutterGeometry, gutterMaterial);
  rightGutter.position.set(2.15, -0.1, -LANE_LENGTH / 2);
  rightGutter.receiveShadow = true;
  scene.add(rightGutter);
}

function createLaneMarkings() {
  const foulLineGeometry = new THREE.BoxGeometry(LANE_WIDTH, 0.02, 0.2);
  const foulLineMaterial = new THREE.MeshPhongMaterial({ color: 0xff0000 });
  const foulLine = new THREE.Mesh(foulLineGeometry, foulLineMaterial);
  foulLine.position.set(0, MARKING_Y, 0);
  foulLine.receiveShadow = true;
  scene.add(foulLine);

  const dotGeometry = new THREE.CylinderGeometry(0.04, 0.04, 0.02, 16);
  const dotMaterial = new THREE.MeshPhongMaterial({ color: 0x222222 });
  const dotRowsZ = [3, 10];

  dotRowsZ.forEach(z => {
    for (let i = -3; i <= 3; i++) {
      const dot = new THREE.Mesh(dotGeometry, dotMaterial);
      dot.position.set(i * 0.4, MARKING_Y, z);
      scene.add(dot);
    }
  });

  const arrowGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.02, 3);
  const arrowMaterial = new THREE.MeshPhongMaterial({ color: 0x222222 });
  const vShapeOffsets = [0, -0.5, -1.0, -1.5, -1.0, -0.5, 0];

  for (let i = -3; i <= 3; i++) {
    const arrow = new THREE.Mesh(arrowGeometry, arrowMaterial);
    arrow.rotation.y = Math.PI;
    const arrowZ = -15 + vShapeOffsets[i + 3];
    arrow.position.set(i * 0.4, MARKING_Y, arrowZ);
    scene.add(arrow);
  }
}

function createBowlingLane() {
  createLaneSurfaces();
  createLaneMarkings();
}

function createPinGeometry() {
  const points = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.2, 0.05),
    new THREE.Vector2(0.38, 0.35),
    new THREE.Vector2(0.12, 0.85),
    new THREE.Vector2(0.22, 1.1),
    new THREE.Vector2(0.0, 1.25)
  ];
  return new THREE.LatheGeometry(points, 32);
}

function createPins() {
  const pinGeometry = createPinGeometry();
  const pinMaterial = new THREE.MeshPhongMaterial({
    color: 0xffffff,
    shininess: 90
  });
  //Create the stripe geometry and material once
  const stripeGeometry = new THREE.CylinderGeometry(0.13, 0.13, 0.05, 32);
  const stripeMaterial = new THREE.MeshPhongMaterial({ color: 0xff0000 });

  const pinPositions = [
    { x: 0.0, z: -57.000 },
    { x: -0.5, z: -57.866 },
    { x: 0.5, z: -57.866 },
    { x: -1.0, z: -58.732 },
    { x: 0.0, z: -58.732 },
    { x: 1.0, z: -58.732 },
    { x: -1.5, z: -59.598 },
    { x: -0.5, z: -59.598 },
    { x: 0.5, z: -59.598 },
    { x: 1.5, z: -59.598 }
  ];

  for (const pos of pinPositions) {
    const pin = new THREE.Mesh(pinGeometry, pinMaterial);
    pin.position.set(pos.x, LANE_THICKNESS / 2, pos.z);
    pin.castShadow = true;
    pin.receiveShadow = true;
    scene.add(pin);

    //Create and place the stripe on each pin
    const stripe = new THREE.Mesh(stripeGeometry, stripeMaterial);
    // Position it at the neck height (0.85) + the base floor height
    stripe.position.set(pos.x, (LANE_THICKNESS / 2) + 0.85, pos.z);
    scene.add(stripe);
  }
}

function createBowlingBall() {
  const ballGroup = new THREE.Group();
  ballGroup.position.set(0, BALL_RADIUS + LANE_THICKNESS / 2, 10);

  const ballGeometry = new THREE.SphereGeometry(BALL_RADIUS, 32, 32);
  const ballMaterial = new THREE.MeshPhongMaterial({
    color: 0x1a1a6e,
    shininess: 120
  });
  const ball = new THREE.Mesh(ballGeometry, ballMaterial);
  ball.castShadow = true;
  ball.receiveShadow = true;
  ballGroup.add(ball);

  const holeGeometry = new THREE.CylinderGeometry(0.04, 0.04, 0.2, 16);
  const holeMaterial = new THREE.MeshPhongMaterial({ color: 0x111111 });
  const holeOffsets = [
    { x: -0.08, y: 0.38, z: 0.05 },
    { x: 0.08, y: 0.38, z: 0.05 },
    { x: 0.0, y: 0.35, z: -0.12 }
  ];

  for (const offset of holeOffsets) {
    const hole = new THREE.Mesh(holeGeometry, holeMaterial);
    hole.position.set(offset.x, offset.y, offset.z);
    ballGroup.add(hole);
  }

  scene.add(ballGroup);
}

function createPinDeck() {
  // 3.5 wide, 0.2 thick, and 2 units long
  const deckGeometry = new THREE.BoxGeometry(LANE_WIDTH, LANE_THICKNESS, 2);
  
  // A darker wood/contrasting color
  const deckMaterial = new THREE.MeshPhongMaterial({ 
    color: 0x8B4513, // SaddleBrown
    shininess: 40 
  });
  
  const pinDeck = new THREE.Mesh(deckGeometry, deckMaterial);
  
  // The lane goes from Z = 0 to Z = -60. 
  // We place the 2-unit deck right behind it at Z = -61.
  pinDeck.position.set(0, 0, -61);
  pinDeck.receiveShadow = true;
  
  scene.add(pinDeck);
}

function createBowlingAlley() {
  createBowlingLane();
  createPins();
  createBowlingBall();
  createPinDeck();
}

createBowlingAlley();

// Set camera position for bowler's perspective
const cameraTranslate = new THREE.Matrix4();
cameraTranslate.makeTranslation(0, 5, 12);
camera.applyMatrix4(cameraTranslate);

// Orbit controls
const controls = new OrbitControls(camera, renderer.domElement);
let isOrbitEnabled = true;

// Handle key events
function handleKeyDown(e) {
  if (e.key === "o") {
    isOrbitEnabled = !isOrbitEnabled;
  }
}

document.addEventListener('keydown', handleKeyDown);

// Animation function
function animate() {
  requestAnimationFrame(animate);

  // Update controls
  controls.enabled = isOrbitEnabled;
  controls.update();

  renderer.render(scene, camera);
}

// Handle browser window resizing
window.addEventListener('resize', () => {
  // Update the camera's aspect ratio
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  
  // Update the renderer's size
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
