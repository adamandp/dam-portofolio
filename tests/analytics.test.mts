import test from "node:test";
import assert from "node:assert/strict";
import {parseVisitorEvent,publicPath,normalizeSource} from "../lib/analytics/events.ts";
const id="12345678-1234-1234-1234-123456789abc";
const sample={event:"page_view",path:"/",visitor:id,session:id,source:"www.google.com",device:"desktop",active_seconds:99};
test("public-only page tracking",()=>{assert.ok(publicPath("/projects/1-creamy-cream"));for(const p of ["/admin-dashboard","/api/analytics","/projects/1-x?token=secret","/login"])assert.equal(publicPath(p),false);});
test("source normalization",()=>{assert.equal(normalizeSource("gemini.google.com"),"Gemini");assert.equal(normalizeSource("www.google.co.id"),"Google");assert.equal(normalizeSource("unknown.example"),"other");});
test("event validation and bounded duration",()=>{assert.equal(parseVisitorEvent(sample)?.active_seconds,0);assert.equal(parseVisitorEvent({...sample,event:"heartbeat"})?.active_seconds,60);assert.equal(parseVisitorEvent({...sample,visitor:"email@example.com"}),null);});
