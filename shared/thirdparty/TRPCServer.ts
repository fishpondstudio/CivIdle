import { logError } from "../utilities/Helper";

export interface JsonRpcRequest {
   jsonrpc: "2.0";
   id?: string | number | null;
   method: string;
   params: any[];
}

export interface JsonRpcResponse {
   jsonrpc: "2.0";
   id?: string | number | null;
}

export interface JsonRpcErrorResponse extends JsonRpcResponse {
   error: {
      code: number;
      message: string;
      data?: any;
   };
}

export interface JsonRpcSuccessResponse extends JsonRpcResponse {
   result: any;
}

/**
 * Type guard to check if a given object is a valid JSON-RPC request.
 */
export function isJsonRpcRequest(req: any): req is JsonRpcRequest {
   // The request comes straight from the wire, so it can be anything, including null or a primitive
   if (typeof req !== "object" || req === null) return false;
   if (req.jsonrpc !== "2.0") return false;
   if (typeof req.method !== "string") return false;
   if (!Array.isArray(req.params)) return false;
   return true;
}

/**
 * Type guard to check if an object has a certain property.
 */
function hasProperty<T, P extends string>(obj: T, prop: P): obj is T & Record<P, unknown> {
   return typeof obj === "object" && obj !== null && prop in obj;
}

/**
 * Looks up a method that a remote caller is allowed to invoke. Only methods that the service (or its
 * class chain) defines itself are callable: everything inherited from Object.prototype (valueOf,
 * hasOwnProperty, toString...), the constructor and "_" prefixed members are not. Accessors are never
 * invoked during the lookup.
 */
function findMethod(service: object, method: string): ((...params: any[]) => any) | null {
   if (typeof service !== "object" || service === null) return null;
   if (method === "constructor" || method.startsWith("_")) return null;
   let obj: object | null = service;
   while (obj !== null && obj !== Object.prototype) {
      const descriptor = Object.getOwnPropertyDescriptor(obj, method);
      if (descriptor) {
         return typeof descriptor.value === "function" ? descriptor.value : null;
      }
      obj = Object.getPrototypeOf(obj);
   }
   return null;
}

function getErrorCode(err: unknown) {
   if (hasProperty(err, "code") && typeof err.code === "number") {
      return err.code;
   }
   return -32000;
}

function getErrorMessage(err: unknown) {
   if (hasProperty(err, "message") && typeof err.message === "string") {
      return err.message;
   }
   return "";
}

/**
 * Returns the id or null if there is no valid id.
 */
function getRequestId(req: unknown) {
   if (hasProperty(req, "id")) {
      const id = req.id;
      if (typeof id === "string" || typeof id === "number") return id;
   }
   return null;
}

export async function handleRpc(
   request: JsonRpcRequest,
   service: object,
): Promise<JsonRpcErrorResponse | JsonRpcSuccessResponse> {
   const id = getRequestId(request);
   if (!isJsonRpcRequest(request)) {
      //The JSON sent is not a valid Request object
      return {
         jsonrpc: "2.0",
         id,
         error: { code: -32600, message: "Invalid Request" },
      };
   }
   const { jsonrpc, method, params } = request;
   const func = findMethod(service, method);
   if (!func) {
      // Note: do not log the service object here, the method name is controlled by the caller
      console.log("Method %s not found", String(method).slice(0, 64));
      return {
         jsonrpc,
         id,
         error: { code: -32601, message: `Method not found: ${String(method).slice(0, 64)}` },
      };
   }
   try {
      const result = await func.apply(service, params);
      return { jsonrpc, id, result };
   } catch (err) {
      logError(err);
      return {
         jsonrpc,
         id,
         error: {
            code: getErrorCode(err),
            message: getErrorMessage(err),
         },
      };
   }
}
