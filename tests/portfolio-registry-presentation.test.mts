import { test } from "node:test";
import assert from "node:assert/strict";
import { registrySections, registryMemberUrl, infrastructureKind } from "../lib/portfolio-registry-presentation.ts";

const p = (id: number, title: string, category: "frontend" | "backend" = "backend", deploymentUrL?: string) => ({id,title,category,deploymentUrL});
test("portfolio main, additional applications, backend services, and infrastructure are separate", () => {
  const members = [
    p(14,"DAM Portofolio — Accounts Dashboard","frontend"),p(15,"DAM Portofolio — Accounts Service"),
    p(16,"DAM Portofolio — Application","frontend"),p(25,"Object Storage — portfolio-assets"),
    p(35,"PostgreSQL — portofolio-cs"),p(37,"Redis — dam-redis"),p(20,"Milvus — Zilliz Cloud")
  ];
  const result=registrySections({name:"DAM Portofolio",type:"product"},members);
  assert.equal(result.main?.id,16);
  assert.deepEqual(result.additionalApplications.map(x=>x.id),[14]);
  assert.deepEqual(result.backendServices.map(x=>x.id),[15]);
  assert.deepEqual(result.infrastructure.map(x=>x.id),[25,35,37,20]);
  assert.equal(infrastructureKind("Jobs Research — Accounts Service"),null);
});
test("primary selection uses category flags rather than frontend/backend title suffixes", () => {
  for (const name of ["Creamy Cream", "Chat with PDF"]) {
    const result=registrySections({name,type:"product"},[p(1,name,"frontend"),p(2,name,"backend")]);
    assert.equal(result.main?.id,1);
    assert.deepEqual(result.backendServices.map(x=>x.id),[2]);
  }
  assert.equal(registrySections({name:"Neural Classifier",type:"product"},[p(1,"Neural Classifier — Web","frontend"),p(2,"Neural Classifier","backend")]).main?.id,1);
  assert.equal(registrySections({name:"Shared Infrastructure",type:"shared"},[p(1,"Milvus — Zilliz Cloud")]).main,undefined);
});
test("parent route is used only for primary or explicitly configured paths", () => {
  const group={baseUrl:"https://jobsresearch.adamandp.com",projectPaths:{"17":"/accounts-dashboard"}};
  assert.equal(registryMemberUrl(group,p(19,"Jobs Research — Application","frontend"),"main"),"https://jobsresearch.adamandp.com");
  assert.equal(registryMemberUrl(group,p(17,"Accounts Dashboard","frontend"),"service"),"https://jobsresearch.adamandp.com/accounts-dashboard");
  assert.equal(registryMemberUrl(group,p(18,"Accounts Service","backend","https://service.example.com"),"service"),"https://service.example.com");
  assert.equal(registryMemberUrl(group,p(20,"Milvus — Zilliz Cloud","backend","https://example.com"),"infrastructure"),undefined);
  assert.equal(registryMemberUrl({baseUrl:"",projectPaths:{}},p(1,"Application","frontend","javascript:alert(1)"),"main"),undefined);
});
