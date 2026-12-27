import assert from "node:assert/strict";

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";

async function req(
  path: string,
  opts: RequestInit & { cookie?: string } = {}
): Promise<Response> {
  const headers = new Headers(opts.headers);
  if (opts.cookie) {
    headers.set("cookie", opts.cookie);
  }
  return fetch(`${BASE}${path}`, {
    ...opts,
    headers,
    redirect: "manual",
  });
}

async function run() {
  console.log("Running full-stack & security tests against", BASE);

  // 1. Public pages
  for (const p of [
    "/",
    "/preview",
    "/preview/BLY-2026-001",
    "/preview/BLY-2026-002",
    "/preview/BLY-2026-003",
    "/admin/login",
  ]) {
    const r = await req(p);
    assert.equal(r.status, 200, `Expected 200 for ${p}, got ${r.status}`);
  }
  console.log("✓ Public SSR pages (/, /preview, /preview/[code], /admin/login) -> 200");

  // 2. Auth protection
  const adminUnauth = await req("/admin");
  assert.equal(
    adminUnauth.status,
    307,
    `Expected 307 redirect for unauthenticated /admin, got ${adminUnauth.status}`
  );

  for (const ep of [
    "/api/admin/overview",
    "/api/admin/settings",
    "/api/admin/orders",
    "/api/admin/services",
    "/api/admin/projects",
    "/api/admin/inquiries",
  ]) {
    const r = await req(ep);
    assert.equal(r.status, 401, `Expected 401 for unauthenticated ${ep}, got ${r.status}`);
  }
  console.log("✓ Auth guards block unauthenticated /admin and /api/admin/*");

  // 3. Path traversal protection
  const trav = await req("/api/uploads/models/..%2F..%2F..%2F.env");
  assert.ok(
    trav.status === 403 || trav.status === 404,
    `Expected 403/404 for path traversal, got ${trav.status}`
  );
  console.log("✓ Upload static route blocks path traversal");

  // 4. Invalid login rejected
  const badLogin = await req("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@bilyinterior.id",
      password: "WrongPassword123",
    }),
  });
  assert.equal(badLogin.status, 401, "Expected 401 for wrong password");

  // 5. Valid login succeeds & sets HttpOnly cookie
  const goodLogin = await req("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@bilyinterior.id",
      password: "BilyAdmin2026!",
    }),
  });
  assert.equal(goodLogin.status, 200, "Expected 200 for valid admin login");
  const setCookie = goodLogin.headers.get("set-cookie") || "";
  assert.ok(
    setCookie.includes("bily_admin_session=") && setCookie.toLowerCase().includes("httponly"),
    "Expected HttpOnly session cookie"
  );
  const cookiePair = setCookie.split(";")[0];
  console.log("✓ Admin login sets HttpOnly signed session cookie");

  // 6. Disallowed upload extension rejected
  const badFd = new FormData();
  badFd.append("file", new Blob(["<script>alert(1)</script>"]), "malicious.html");
  badFd.append("kind", "models");
  const badUpload = await req("/api/admin/upload", {
    method: "POST",
    body: badFd,
    cookie: cookiePair,
  });
  assert.equal(badUpload.status, 400, "Expected 400 for disallowed .html upload");
  console.log("✓ Upload validator rejects disallowed file extensions");

  // 7. Upload valid ASCII STL + Create 3D Order + Public Preview + Client Feedback + Cleanup
  const sampleAsciiStl = `solid testcube
facet normal 0 0 1
  outer loop
    vertex 0 0 0
    vertex 100 0 0
    vertex 0 100 0
  endloop
endfacet
endsolid testcube`;
  const stlFd = new FormData();
  stlFd.append("file", new Blob([sampleAsciiStl]), "test-cabinet.stl");
  stlFd.append("kind", "models");
  const stlUpload = await req("/api/admin/upload", {
    method: "POST",
    body: stlFd,
    cookie: cookiePair,
  });
  assert.equal(stlUpload.status, 201, "Expected 201 for valid .stl upload");
  const uploaded = await stlUpload.json();
  assert.ok(uploaded.url.startsWith("/api/uploads/models/"));

  const createOrder = await req("/api/admin/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cookie: cookiePair,
    body: JSON.stringify({
      orderCode: "BLY-TEST-999",
      projectTitle: "Test Kabinet Custom",
      clientName: "Budi Test",
      roomType: "Ruang Kerja",
      status: "Desain 3D",
      progress: 40,
      modelFileUrl: uploaded.url,
      modelFileName: uploaded.fileName,
      modelFormat: "stl",
      modelFileSize: uploaded.size,
      dimensionsText: "100 x 100 x 50 cm",
      materialsText: "Multipleks 18mm",
      designerNotes: "Catatan test",
      isPublished: true,
    }),
  });
  assert.equal(createOrder.status, 201, "Expected 201 when creating 3D order");
  const createdOrder = (await createOrder.json()).item;

  // Public preview lookup
  const previewLookup = await req("/api/public/preview/BLY-TEST-999");
  assert.equal(previewLookup.status, 200, "Expected 200 for public order lookup");
  const previewData = await previewLookup.json();
  assert.equal(previewData.order.orderCode, "BLY-TEST-999");

  // Verify model file is downloadable
  const modelResp = await req(previewData.order.modelFileUrl);
  assert.equal(modelResp.status, 200, "Expected 200 for uploaded 3D model download");

  // Client feedback submission
  const fbResp = await req("/api/public/preview/BLY-TEST-999/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      approvalStatus: "Disetujui",
      feedback: "Sudah sesuai, silakan lanjut produksi.",
    }),
  });
  assert.equal(fbResp.status, 200, "Expected 200 for client feedback");
  const fbData = await fbResp.json();
  assert.equal(fbData.clientApprovalStatus, "Disetujui");

  // Cleanup test order
  const delOrder = await req(`/api/admin/orders/${createdOrder.id}`, {
    method: "DELETE",
    cookie: cookiePair,
  });
  assert.equal(delOrder.status, 200);
  console.log("✓ 3D CAD upload -> Order Code creation -> Public preview -> Client approval -> Delete");

  // 8. Public inquiry submission -> Admin read/update/delete
  const inqPost = await req("/api/public/inquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test Klien Purwokerto",
      phone: "081234567890",
      serviceType: "Kitchen Set & Pantry Custom",
      location: "Purwokerto Barat",
      message: "Ingin survei kitchen set minggu depan.",
    }),
  });
  assert.equal(inqPost.status, 201);
  const inqCreated = await inqPost.json();

  const inqUpdate = await req(`/api/admin/inquiries/${inqCreated.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    cookie: cookiePair,
    body: JSON.stringify({ status: "Dihubungi", adminNotes: "Sudah WA" }),
  });
  assert.equal(inqUpdate.status, 200);

  const inqDel = await req(`/api/admin/inquiries/${inqCreated.id}`, {
    method: "DELETE",
    cookie: cookiePair,
  });
  assert.equal(inqDel.status, 200);
  console.log("✓ Public inquiry form -> Admin status update -> Delete");

  // 9. Seeded STEP model file accessible
  const stepOrder = await req("/api/public/preview/BLY-2026-003");
  assert.equal(stepOrder.status, 200);
  const stepData = await stepOrder.json();
  assert.equal(stepData.order.modelFormat, "step");
  const stepFile = await req(stepData.order.modelFileUrl);
  assert.equal(stepFile.status, 200);
  const stepText = await stepFile.text();
  assert.ok(stepText.includes("ISO-10303-21"), "STEP file should be valid ISO-10303-21");
  console.log("✓ Seeded STEP model (BLY-2026-003) verified");

  // 10. Logout
  const logout = await req("/api/auth/logout", {
    method: "POST",
    cookie: cookiePair,
  });
  assert.equal(logout.status, 200);
  console.log("✓ Logout succeeds");

  console.log("\nALL TESTS PASSED SUCCESSFULLY!");
}

run().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
