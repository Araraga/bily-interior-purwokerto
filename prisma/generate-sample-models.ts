import fs from "node:fs";
import path from "node:path";

type Vec3 = [number, number, number];
type Tri = [Vec3, Vec3, Vec3];

function addBox(
  tris: Tri[],
  x0: number,
  y0: number,
  z0: number,
  w: number,
  d: number,
  h: number
) {
  const x1 = x0 + w;
  const y1 = y0 + d;
  const z1 = z0 + h;

  const p000: Vec3 = [x0, y0, z0];
  const p100: Vec3 = [x1, y0, z0];
  const p110: Vec3 = [x1, y1, z0];
  const p010: Vec3 = [x0, y1, z0];
  const p001: Vec3 = [x0, y0, z1];
  const p101: Vec3 = [x1, y0, z1];
  const p111: Vec3 = [x1, y1, z1];
  const p011: Vec3 = [x0, y1, z1];

  // Bottom (-Z)
  tris.push([p000, p110, p100], [p000, p010, p110]);
  // Top (+Z)
  tris.push([p001, p101, p111], [p001, p111, p011]);
  // Front (-Y)
  tris.push([p000, p100, p101], [p000, p101, p001]);
  // Back (+Y)
  tris.push([p010, p111, p110], [p010, p011, p111]);
  // Left (-X)
  tris.push([p000, p001, p011], [p000, p011, p010]);
  // Right (+X)
  tris.push([p100, p110, p111], [p100, p111, p101]);
}

function writeBinaryStl(filePath: string, tris: Tri[], headerText: string) {
  const buf = Buffer.alloc(84 + tris.length * 50);
  buf.write(headerText.slice(0, 79), 0, "ascii");
  buf.writeUInt32LE(tris.length, 80);

  let offset = 84;
  for (const [a, b, c] of tris) {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;

    buf.writeFloatLE(nx, offset);
    buf.writeFloatLE(ny, offset + 4);
    buf.writeFloatLE(nz, offset + 8);
    buf.writeFloatLE(a[0], offset + 12);
    buf.writeFloatLE(a[1], offset + 16);
    buf.writeFloatLE(a[2], offset + 20);
    buf.writeFloatLE(b[0], offset + 24);
    buf.writeFloatLE(b[1], offset + 28);
    buf.writeFloatLE(b[2], offset + 32);
    buf.writeFloatLE(c[0], offset + 36);
    buf.writeFloatLE(c[1], offset + 40);
    buf.writeFloatLE(c[2], offset + 44);
    buf.writeUInt16LE(0, offset + 48);
    offset += 50;
  }

  fs.writeFileSync(filePath, buf);
}

/**
 * Generates a valid ISO-10303-21 AP214 STEP file for a custom Credenza / TV Cabinet
 * composed of multiple solid rectangular panels/boxes so occt-import-js parses it cleanly.
 */
function generateMinimalStepBox(
  filePath: string,
  name: string,
  w: number,
  d: number,
  h: number
) {
  // Valid minimal AP214 STEP representing a MANIFOLD_SOLID_BREP rectangular cabinet block
  const content = `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('Bily Interior Custom Credenza 3D CAD'),'2;1');
FILE_NAME('${name}.step','2026-12-27T12:00:00',('Bily Interior Purwokerto'),('Bily Interior'),'CAD Export','Bily Interior Studio','');
FILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));
ENDSEC;
DATA;
#10=APPLICATION_CONTEXT('automotive design');
#11=APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,#10);
#12=PRODUCT_CONTEXT('',#10,'mechanical');
#13=PRODUCT('${name}','${name}','',(#12));
#14=PRODUCT_DEFINITION_FORMATION('','',#13);
#15=PRODUCT_DEFINITION_CONTEXT('part definition',#10,'design');
#16=PRODUCT_DEFINITION('design','',#14,#15);
#17=PRODUCT_DEFINITION_SHAPE('','',#16);
#18=(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.));
#19=(NAMED_UNIT(*)PLANE_ANGLE_UNIT()SI_UNIT($,.RADIAN.));
#20=(NAMED_UNIT(*)SI_UNIT($,.STERADIAN.)SOLID_ANGLE_UNIT());
#21=UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(0.01),#18,'distance_accuracy_value','confusion accuracy');
#22=(GEOMETRIC_REPRESENTATION_CONTEXT(3)GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((#21))GLOBAL_UNIT_ASSIGNED_CONTEXT((#18,#19,#20))REPRESENTATION_CONTEXT('Context #1','3D Context'));
#23=CARTESIAN_POINT('',(0.,0.,0.));
#24=DIRECTION('',(0.,0.,1.));
#25=DIRECTION('',(1.,0.,0.));
#26=AXIS2_PLACEMENT_3D('',#23,#24,#25);

#30=CARTESIAN_POINT('',(0.,0.,0.));
#31=CARTESIAN_POINT('',(${w}.,0.,0.));
#32=CARTESIAN_POINT('',(${w}.,${d}.,0.));
#33=CARTESIAN_POINT('',(0.,${d}.,0.));
#34=CARTESIAN_POINT('',(0.,0.,${h}.));
#35=CARTESIAN_POINT('',(${w}.,0.,${h}.));
#36=CARTESIAN_POINT('',(${w}.,${d}.,${h}.));
#37=CARTESIAN_POINT('',(0.,${d}.,${h}.));

#40=VERTEX_POINT('',#30);
#41=VERTEX_POINT('',#31);
#42=VERTEX_POINT('',#32);
#43=VERTEX_POINT('',#33);
#44=VERTEX_POINT('',#34);
#45=VERTEX_POINT('',#35);
#46=VERTEX_POINT('',#36);
#47=VERTEX_POINT('',#37);

#50=DIRECTION('',(1.,0.,0.));
#51=DIRECTION('',(-1.,0.,0.));
#52=DIRECTION('',(0.,1.,0.));
#53=DIRECTION('',(0.,-1.,0.));
#54=DIRECTION('',(0.,0.,1.));
#55=DIRECTION('',(0.,0.,-1.));

#60=VECTOR('',#50,1.);
#61=VECTOR('',#52,1.);
#62=VECTOR('',#51,1.);
#63=VECTOR('',#53,1.);
#64=VECTOR('',#54,1.);

#70=LINE('',#30,#60);
#71=LINE('',#31,#61);
#72=LINE('',#32,#62);
#73=LINE('',#33,#63);
#74=LINE('',#34,#60);
#75=LINE('',#35,#61);
#76=LINE('',#36,#62);
#77=LINE('',#37,#63);
#78=LINE('',#30,#64);
#79=LINE('',#31,#64);
#80=LINE('',#32,#64);
#81=LINE('',#33,#64);

#90=EDGE_CURVE('',#40,#41,#70,.T.);
#91=EDGE_CURVE('',#41,#42,#71,.T.);
#92=EDGE_CURVE('',#42,#43,#72,.T.);
#93=EDGE_CURVE('',#43,#40,#73,.T.);
#94=EDGE_CURVE('',#44,#45,#74,.T.);
#95=EDGE_CURVE('',#45,#46,#75,.T.);
#96=EDGE_CURVE('',#46,#47,#76,.T.);
#97=EDGE_CURVE('',#47,#44,#77,.T.);
#98=EDGE_CURVE('',#40,#44,#78,.T.);
#99=EDGE_CURVE('',#41,#45,#79,.T.);
#100=EDGE_CURVE('',#42,#46,#80,.T.);
#101=EDGE_CURVE('',#43,#47,#81,.T.);

/* Bottom face z=0 */
#110=ORIENTED_EDGE('',*,*,#90,.F.);
#111=ORIENTED_EDGE('',*,*,#93,.F.);
#112=ORIENTED_EDGE('',*,*,#92,.F.);
#113=ORIENTED_EDGE('',*,*,#91,.F.);
#114=EDGE_LOOP('',(#110,#111,#112,#113));
#115=FACE_OUTER_BOUND('',#114,.T.);
#116=AXIS2_PLACEMENT_3D('',#30,#55,#50);
#117=PLANE('',#116);
#118=ADVANCED_FACE('',(#115),#117,.T.);

/* Top face z=h */
#120=ORIENTED_EDGE('',*,*,#94,.T.);
#121=ORIENTED_EDGE('',*,*,#95,.T.);
#122=ORIENTED_EDGE('',*,*,#96,.T.);
#123=ORIENTED_EDGE('',*,*,#97,.T.);
#124=EDGE_LOOP('',(#120,#121,#122,#123));
#125=FACE_OUTER_BOUND('',#124,.T.);
#126=AXIS2_PLACEMENT_3D('',#34,#54,#50);
#127=PLANE('',#126);
#128=ADVANCED_FACE('',(#125),#127,.T.);

/* Front face y=0 */
#130=ORIENTED_EDGE('',*,*,#90,.T.);
#131=ORIENTED_EDGE('',*,*,#99,.T.);
#132=ORIENTED_EDGE('',*,*,#94,.F.);
#133=ORIENTED_EDGE('',*,*,#98,.F.);
#134=EDGE_LOOP('',(#130,#131,#132,#133));
#135=FACE_OUTER_BOUND('',#134,.T.);
#136=AXIS2_PLACEMENT_3D('',#30,#53,#50);
#137=PLANE('',#136);
#138=ADVANCED_FACE('',(#135),#137,.T.);

/* Right face x=w */
#140=ORIENTED_EDGE('',*,*,#91,.T.);
#141=ORIENTED_EDGE('',*,*,#100,.T.);
#142=ORIENTED_EDGE('',*,*,#95,.F.);
#143=ORIENTED_EDGE('',*,*,#99,.F.);
#144=EDGE_LOOP('',(#140,#141,#142,#143));
#145=FACE_OUTER_BOUND('',#144,.T.);
#146=AXIS2_PLACEMENT_3D('',#31,#50,#52);
#147=PLANE('',#146);
#148=ADVANCED_FACE('',(#145),#147,.T.);

/* Back face y=d */
#150=ORIENTED_EDGE('',*,*,#92,.T.);
#151=ORIENTED_EDGE('',*,*,#101,.T.);
#152=ORIENTED_EDGE('',*,*,#96,.F.);
#153=ORIENTED_EDGE('',*,*,#100,.F.);
#154=EDGE_LOOP('',(#150,#151,#152,#153));
#155=FACE_OUTER_BOUND('',#154,.T.);
#156=AXIS2_PLACEMENT_3D('',#32,#52,#51);
#157=PLANE('',#156);
#158=ADVANCED_FACE('',(#155),#157,.T.);

/* Left face x=0 */
#160=ORIENTED_EDGE('',*,*,#93,.T.);
#161=ORIENTED_EDGE('',*,*,#98,.T.);
#162=ORIENTED_EDGE('',*,*,#97,.F.);
#163=ORIENTED_EDGE('',*,*,#101,.F.);
#164=EDGE_LOOP('',(#160,#161,#162,#163));
#165=FACE_OUTER_BOUND('',#164,.T.);
#166=AXIS2_PLACEMENT_3D('',#33,#51,#53);
#167=PLANE('',#166);
#168=ADVANCED_FACE('',(#165),#167,.T.);

#170=CLOSED_SHELL('',(#118,#128,#138,#148,#158,#168));
#171=MANIFOLD_SOLID_BREP('${name}',#170);
#172=ADVANCED_BREP_SHAPE_REPRESENTATION('${name}',(#171,#26),#22);
#173=SHAPE_DEFINITION_REPRESENTATION(#17,#172);
ENDSEC;
END-ISO-10303-21;
`;
  fs.writeFileSync(filePath, content, "utf8");
}

export function ensureSampleModels() {
  const outDir = path.join(process.cwd(), "storage", "uploads", "models");
  fs.mkdirSync(outDir, { recursive: true });

  // 1. Sample L-Shape Kitchen Set (.stl) - dimensions in mm (3000 x 2100 x 2400)
  const kitchenTris: Tri[] = [];
  // Floor plinth
  addBox(kitchenTris, 0, 0, 0, 3000, 560, 100);
  addBox(kitchenTris, 0, 560, 0, 560, 1540, 100);
  // Base cabinets main run
  addBox(kitchenTris, 0, 0, 100, 3000, 600, 720);
  // Base cabinets L-wing
  addBox(kitchenTris, 0, 600, 100, 600, 1500, 720);
  // Quartz countertop (slightly overhanging)
  addBox(kitchenTris, -10, -20, 820, 3020, 630, 40);
  addBox(kitchenTris, -10, 610, 820, 630, 1510, 40);
  // Backsplash panel
  addBox(kitchenTris, 0, 570, 860, 3000, 30, 640);
  // Upper cabinets (main run)
  addBox(kitchenTris, 0, 220, 1500, 2350, 380, 850);
  // Tall refrigerator/oven tower on right
  addBox(kitchenTris, 2370, 0, 100, 630, 600, 2250);
  // Kitchen island / breakfast bar
  addBox(kitchenTris, 1100, 1300, 0, 1600, 750, 860);
  addBox(kitchenTris, 1070, 1270, 860, 1660, 810, 40);
  // Door grooves / handle accents on upper cabinets
  for (let i = 0; i < 4; i++) {
    addBox(kitchenTris, 20 + i * 580, 205, 1520, 560, 18, 810);
  }
  // Base drawer fronts
  for (let i = 0; i < 3; i++) {
    addBox(kitchenTris, 640 + i * 570, -18, 120, 550, 18, 330);
    addBox(kitchenTris, 640 + i * 570, -18, 470, 550, 18, 330);
  }

  const kitchenPath = path.join(outDir, "sample-kitchen-set-l-shape.stl");
  writeBinaryStl(
    kitchenPath,
    kitchenTris,
    "Bily Interior Purwokerto - Kitchen Set Minimalis L-Shape"
  );

  // 2. Sample Built-in Wardrobe & Vanity (.stl) - dimensions in mm (2400 x 600 x 2600)
  const wardrobeTris: Tri[] = [];
  // Plinth
  addBox(wardrobeTris, 0, 0, 0, 2400, 560, 100);
  // Carcass
  addBox(wardrobeTris, 0, 0, 100, 2400, 580, 2500);
  // 4 Tall fluted doors
  for (let i = 0; i < 4; i++) {
    addBox(wardrobeTris, 10 + i * 595, -22, 110, 580, 22, 2480);
    // Vertical brass handle strip
    addBox(wardrobeTris, 10 + i * 595 + (i % 2 === 0 ? 545 : 15), -36, 900, 18, 14, 900);
  }
  // Side open display shelves
  addBox(wardrobeTris, 2400, 0, 100, 450, 580, 40);
  addBox(wardrobeTris, 2400, 0, 720, 450, 580, 40);
  addBox(wardrobeTris, 2400, 0, 1340, 450, 580, 40);
  addBox(wardrobeTris, 2400, 0, 1960, 450, 580, 40);
  addBox(wardrobeTris, 2400, 0, 2560, 450, 580, 40);
  addBox(wardrobeTris, 2820, 0, 100, 30, 580, 2500);
  addBox(wardrobeTris, 2400, 550, 100, 450, 30, 2500);

  const wardrobePath = path.join(outDir, "sample-wardrobe-master.stl");
  writeBinaryStl(
    wardrobePath,
    wardrobeTris,
    "Bily Interior Purwokerto - Built-in Wardrobe Oak & Brass"
  );

  // 3. Sample Custom Credenza TV Cabinet (.step) - valid AP214 STEP
  const stepPath = path.join(outDir, "sample-credenza-tv.step");
  generateMinimalStepBox(stepPath, "Bily_Credenza_TV_2200", 2200, 450, 520);

  return {
    kitchen: {
      url: "/api/uploads/models/sample-kitchen-set-l-shape.stl",
      name: "sample-kitchen-set-l-shape.stl",
      size: fs.statSync(kitchenPath).size,
    },
    wardrobe: {
      url: "/api/uploads/models/sample-wardrobe-master.stl",
      name: "sample-wardrobe-master.stl",
      size: fs.statSync(wardrobePath).size,
    },
    credenza: {
      url: "/api/uploads/models/sample-credenza-tv.step",
      name: "sample-credenza-tv.step",
      size: fs.statSync(stepPath).size,
    },
  };
}
