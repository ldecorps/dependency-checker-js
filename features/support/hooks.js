import { After, Before, setWorldConstructor, World } from "@cucumber/cucumber";
import { rm } from "node:fs/promises";

class Dw extends World {
  constructor(opt) {
    super(opt);
    this.lastCode = 0;
    this.lastOut = "";
    this.tmpRoot = null;
  }
}

setWorldConstructor(Dw);

Before(function () {
  this.lastCode = 0;
  this.lastOut = "";
});

After(async function () {
  if (this.tmpRoot) {
    await rm(this.tmpRoot, { recursive: true, force: true });
    this.tmpRoot = null;
  }
});
