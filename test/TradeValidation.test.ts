import { assert, test } from "vitest";
import { calculateTierAndPrice } from "../shared/logic/CalculateTierAndPrice";
import {
   getBuyAmountRange,
   getTotalSeaTileCost,
   isTradeRequestWellFormed,
   SEA_TILE_COSTS,
} from "../shared/logic/PlayerTradeLogic";
import type { IAddTradeRequest } from "../shared/utilities/Database";
import { isOwnKey } from "../shared/utilities/Helper";
import { handleRpc } from "../shared/thirdparty/TRPCServer";

calculateTierAndPrice();

// Values that come from a client (or another player) can be anything: NaN, Infinity, "constructor"...

function isInRange(amount: number, range: { min: number; max: number }): boolean {
   return !(amount > range.max || amount < range.min);
}

test("getBuyAmountRange fails closed on NaN / Infinity", () => {
   const valid: IAddTradeRequest = {
      buyAmount: 0,
      buyResource: "Car",
      sellAmount: 1000,
      sellResource: "Train",
   };
   const range = getBuyAmountRange(valid, 0.25);
   assert.isTrue(isInRange(range.amount, range));

   for (const sellAmount of [Number.NaN, Number.POSITIVE_INFINITY]) {
      const bad = getBuyAmountRange({ ...valid, sellAmount }, 0.25);
      assert.isFalse(isInRange(1, bad));
      assert.isFalse(isInRange(1e15, bad));
   }
   const noPrice = getBuyAmountRange({ ...valid, buyResource: "constructor" as never }, 0.25);
   assert.isFalse(isInRange(1, noPrice));
});

test("isTradeRequestWellFormed", () => {
   const valid: IAddTradeRequest = {
      buyAmount: 10,
      buyResource: "Car",
      sellAmount: 1000,
      sellResource: "Train",
   };
   assert.isTrue(isTradeRequestWellFormed(valid));
   assert.isFalse(isTradeRequestWellFormed({ ...valid, buyAmount: Number.NaN }));
   assert.isFalse(isTradeRequestWellFormed({ ...valid, sellAmount: Number.NaN }));
   assert.isFalse(isTradeRequestWellFormed({ ...valid, buyAmount: Number.POSITIVE_INFINITY }));
   assert.isFalse(isTradeRequestWellFormed({ ...valid, buyAmount: -5 }));
   assert.isFalse(isTradeRequestWellFormed({ ...valid, sellAmount: 0 }));
   assert.isFalse(isTradeRequestWellFormed({ ...valid, buyAmount: "10" as never }));
   assert.isFalse(isTradeRequestWellFormed({ ...valid, buyResource: "Train" }));
   assert.isFalse(isTradeRequestWellFormed({ ...valid, buyResource: "constructor" as never }));
   assert.isFalse(isTradeRequestWellFormed({ ...valid, sellResource: "__proto__" as never }));
});

test("getTotalSeaTileCost only accepts real sea tile costs", () => {
   const sea = ["-1,-1", "-2,-2"]; // not on the map: counted as sea
   assert.equal(getTotalSeaTileCost(sea, SEA_TILE_COSTS.Capitalism), 2 * SEA_TILE_COSTS.Capitalism);
   assert.equal(getTotalSeaTileCost([], -1), 0);
   for (const cost of [0, -1, Number.NaN, 1e-300, Number.NEGATIVE_INFINITY]) {
      assert.throws(() => getTotalSeaTileCost(sea, cost));
   }
   // Inherited property names are not land tiles
   assert.throws(() => getTotalSeaTileCost(["constructor", "toString"], -1));
});

test("isOwnKey", () => {
   const obj = { a: 1 };
   assert.isTrue(isOwnKey(obj, "a"));
   assert.isFalse(isOwnKey(obj, "constructor"));
   assert.isFalse(isOwnKey(obj, "toString"));
   assert.isFalse(isOwnKey(obj, "__proto__"));
   assert.isFalse(isOwnKey(obj, undefined));
   assert.isFalse(isOwnKey(obj, 1));
});

test("handleRpc only exposes the service's own methods and survives garbage", async () => {
   class Service {
      secret = "do not leak";
      async hello(a: number) {
         return a + 1;
      }
      _private() {
         return "no";
      }
   }
   const service = new Service();
   const call = (request: unknown) => handleRpc(request as never, service);

   assert.deepEqual(await call({ jsonrpc: "2.0", id: 1, method: "hello", params: [1] }), {
      jsonrpc: "2.0",
      id: 1,
      result: 2,
   });
   for (const method of [
      "valueOf",
      "toString",
      "hasOwnProperty",
      "constructor",
      "_private",
      "secret",
      "nope",
   ]) {
      const response = await call({ jsonrpc: "2.0", id: 1, method, params: [] });
      assert.isTrue("error" in response, method);
      assert.notInclude(JSON.stringify(response), "do not leak");
   }
   for (const garbage of [null, undefined, 5, "x", [], {}]) {
      const response = await call(garbage);
      assert.isTrue("error" in response);
   }
});
