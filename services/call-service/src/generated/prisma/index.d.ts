
/**
 * Client
**/

import * as runtime from './runtime/library.js';
import $Types = runtime.Types // general types
import $Public = runtime.Types.Public
import $Utils = runtime.Types.Utils
import $Extensions = runtime.Types.Extensions
import $Result = runtime.Types.Result

export type PrismaPromise<T> = $Public.PrismaPromise<T>


/**
 * Model CallSession
 * 
 */
export type CallSession = $Result.DefaultSelection<Prisma.$CallSessionPayload>
/**
 * Model CallParticipant
 * 
 */
export type CallParticipant = $Result.DefaultSelection<Prisma.$CallParticipantPayload>
/**
 * Model CallSignal
 * 
 */
export type CallSignal = $Result.DefaultSelection<Prisma.$CallSignalPayload>
/**
 * Model CallOperation
 * 
 */
export type CallOperation = $Result.DefaultSelection<Prisma.$CallOperationPayload>
/**
 * Model OutboxEvent
 * 
 */
export type OutboxEvent = $Result.DefaultSelection<Prisma.$OutboxEventPayload>

/**
 * ##  Prisma Client ʲˢ
 *
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient()
 * // Fetch zero or more CallSessions
 * const callSessions = await prisma.callSession.findMany()
 * ```
 *
 *
 * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
 */
export class PrismaClient<
  ClientOptions extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions,
  const U = 'log' extends keyof ClientOptions ? ClientOptions['log'] extends Array<Prisma.LogLevel | Prisma.LogDefinition> ? Prisma.GetEvents<ClientOptions['log']> : never : never,
  ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs
> {
  [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['other'] }

    /**
   * ##  Prisma Client ʲˢ
   *
   * Type-safe database client for TypeScript & Node.js
   * @example
   * ```
   * const prisma = new PrismaClient()
   * // Fetch zero or more CallSessions
   * const callSessions = await prisma.callSession.findMany()
   * ```
   *
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
   */

  constructor(optionsArg ?: Prisma.Subset<ClientOptions, Prisma.PrismaClientOptions>);
  $on<V extends U>(eventType: V, callback: (event: V extends 'query' ? Prisma.QueryEvent : Prisma.LogEvent) => void): PrismaClient;

  /**
   * Connect with the database
   */
  $connect(): $Utils.JsPromise<void>;

  /**
   * Disconnect from the database
   */
  $disconnect(): $Utils.JsPromise<void>;

/**
   * Executes a prepared raw query and returns the number of affected rows.
   * @example
   * ```
   * const result = await prisma.$executeRaw`UPDATE User SET cool = ${true} WHERE email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Executes a raw query and returns the number of affected rows.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$executeRawUnsafe('UPDATE User SET cool = $1 WHERE email = $2 ;', true, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Performs a prepared raw query and returns the `SELECT` data.
   * @example
   * ```
   * const result = await prisma.$queryRaw`SELECT * FROM User WHERE id = ${1} OR email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<T>;

  /**
   * Performs a raw query and returns the `SELECT` data.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$queryRawUnsafe('SELECT * FROM User WHERE id = $1 OR email = $2;', 1, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;


  /**
   * Allows the running of a sequence of read/write operations that are guaranteed to either succeed or fail as a whole.
   * @example
   * ```
   * const [george, bob, alice] = await prisma.$transaction([
   *   prisma.user.create({ data: { name: 'George' } }),
   *   prisma.user.create({ data: { name: 'Bob' } }),
   *   prisma.user.create({ data: { name: 'Alice' } }),
   * ])
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/concepts/components/prisma-client/transactions).
   */
  $transaction<P extends Prisma.PrismaPromise<any>[]>(arg: [...P], options?: { isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>

  $transaction<R>(fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => $Utils.JsPromise<R>, options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<R>


  $extends: $Extensions.ExtendsHook<"extends", Prisma.TypeMapCb<ClientOptions>, ExtArgs, $Utils.Call<Prisma.TypeMapCb<ClientOptions>, {
    extArgs: ExtArgs
  }>>

      /**
   * `prisma.callSession`: Exposes CRUD operations for the **CallSession** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more CallSessions
    * const callSessions = await prisma.callSession.findMany()
    * ```
    */
  get callSession(): Prisma.CallSessionDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.callParticipant`: Exposes CRUD operations for the **CallParticipant** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more CallParticipants
    * const callParticipants = await prisma.callParticipant.findMany()
    * ```
    */
  get callParticipant(): Prisma.CallParticipantDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.callSignal`: Exposes CRUD operations for the **CallSignal** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more CallSignals
    * const callSignals = await prisma.callSignal.findMany()
    * ```
    */
  get callSignal(): Prisma.CallSignalDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.callOperation`: Exposes CRUD operations for the **CallOperation** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more CallOperations
    * const callOperations = await prisma.callOperation.findMany()
    * ```
    */
  get callOperation(): Prisma.CallOperationDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.outboxEvent`: Exposes CRUD operations for the **OutboxEvent** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more OutboxEvents
    * const outboxEvents = await prisma.outboxEvent.findMany()
    * ```
    */
  get outboxEvent(): Prisma.OutboxEventDelegate<ExtArgs, ClientOptions>;
}

export namespace Prisma {
  export import DMMF = runtime.DMMF

  export type PrismaPromise<T> = $Public.PrismaPromise<T>

  /**
   * Validator
   */
  export import validator = runtime.Public.validator

  /**
   * Prisma Errors
   */
  export import PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError
  export import PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError
  export import PrismaClientRustPanicError = runtime.PrismaClientRustPanicError
  export import PrismaClientInitializationError = runtime.PrismaClientInitializationError
  export import PrismaClientValidationError = runtime.PrismaClientValidationError

  /**
   * Re-export of sql-template-tag
   */
  export import sql = runtime.sqltag
  export import empty = runtime.empty
  export import join = runtime.join
  export import raw = runtime.raw
  export import Sql = runtime.Sql



  /**
   * Decimal.js
   */
  export import Decimal = runtime.Decimal

  export type DecimalJsLike = runtime.DecimalJsLike

  /**
   * Metrics
   */
  export type Metrics = runtime.Metrics
  export type Metric<T> = runtime.Metric<T>
  export type MetricHistogram = runtime.MetricHistogram
  export type MetricHistogramBucket = runtime.MetricHistogramBucket

  /**
  * Extensions
  */
  export import Extension = $Extensions.UserArgs
  export import getExtensionContext = runtime.Extensions.getExtensionContext
  export import Args = $Public.Args
  export import Payload = $Public.Payload
  export import Result = $Public.Result
  export import Exact = $Public.Exact

  /**
   * Prisma Client JS version: 6.19.3
   * Query Engine version: c2990dca591cba766e3b7ef5d9e8a84796e47ab7
   */
  export type PrismaVersion = {
    client: string
  }

  export const prismaVersion: PrismaVersion

  /**
   * Utility Types
   */


  export import Bytes = runtime.Bytes
  export import JsonObject = runtime.JsonObject
  export import JsonArray = runtime.JsonArray
  export import JsonValue = runtime.JsonValue
  export import InputJsonObject = runtime.InputJsonObject
  export import InputJsonArray = runtime.InputJsonArray
  export import InputJsonValue = runtime.InputJsonValue

  /**
   * Types of the values used to represent different kinds of `null` values when working with JSON fields.
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  namespace NullTypes {
    /**
    * Type of `Prisma.DbNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.DbNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class DbNull {
      private DbNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.JsonNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.JsonNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class JsonNull {
      private JsonNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.AnyNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.AnyNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class AnyNull {
      private AnyNull: never
      private constructor()
    }
  }

  /**
   * Helper for filtering JSON entries that have `null` on the database (empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const DbNull: NullTypes.DbNull

  /**
   * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const JsonNull: NullTypes.JsonNull

  /**
   * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const AnyNull: NullTypes.AnyNull

  type SelectAndInclude = {
    select: any
    include: any
  }

  type SelectAndOmit = {
    select: any
    omit: any
  }

  /**
   * Get the type of the value, that the Promise holds.
   */
  export type PromiseType<T extends PromiseLike<any>> = T extends PromiseLike<infer U> ? U : T;

  /**
   * Get the return type of a function which returns a Promise.
   */
  export type PromiseReturnType<T extends (...args: any) => $Utils.JsPromise<any>> = PromiseType<ReturnType<T>>

  /**
   * From T, pick a set of properties whose keys are in the union K
   */
  type Prisma__Pick<T, K extends keyof T> = {
      [P in K]: T[P];
  };


  export type Enumerable<T> = T | Array<T>;

  export type RequiredKeys<T> = {
    [K in keyof T]-?: {} extends Prisma__Pick<T, K> ? never : K
  }[keyof T]

  export type TruthyKeys<T> = keyof {
    [K in keyof T as T[K] extends false | undefined | null ? never : K]: K
  }

  export type TrueKeys<T> = TruthyKeys<Prisma__Pick<T, RequiredKeys<T>>>

  /**
   * Subset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection
   */
  export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  };

  /**
   * SelectSubset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection.
   * Additionally, it validates, if both select and include are present. If the case, it errors.
   */
  export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    (T extends SelectAndInclude
      ? 'Please either choose `select` or `include`.'
      : T extends SelectAndOmit
        ? 'Please either choose `select` or `omit`.'
        : {})

  /**
   * Subset + Intersection
   * @desc From `T` pick properties that exist in `U` and intersect `K`
   */
  export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    K

  type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };

  /**
   * XOR is needed to have a real mutually exclusive union type
   * https://stackoverflow.com/questions/42123407/does-typescript-support-mutually-exclusive-types
   */
  type XOR<T, U> =
    T extends object ?
    U extends object ?
      (Without<T, U> & U) | (Without<U, T> & T)
    : U : T


  /**
   * Is T a Record?
   */
  type IsObject<T extends any> = T extends Array<any>
  ? False
  : T extends Date
  ? False
  : T extends Uint8Array
  ? False
  : T extends BigInt
  ? False
  : T extends object
  ? True
  : False


  /**
   * If it's T[], return T
   */
  export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T

  /**
   * From ts-toolbelt
   */

  type __Either<O extends object, K extends Key> = Omit<O, K> &
    {
      // Merge all but K
      [P in K]: Prisma__Pick<O, P & keyof O> // With K possibilities
    }[K]

  type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>

  type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>

  type _Either<
    O extends object,
    K extends Key,
    strict extends Boolean
  > = {
    1: EitherStrict<O, K>
    0: EitherLoose<O, K>
  }[strict]

  type Either<
    O extends object,
    K extends Key,
    strict extends Boolean = 1
  > = O extends unknown ? _Either<O, K, strict> : never

  export type Union = any

  type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K]
  } & {}

  /** Helper Types for "Merge" **/
  export type IntersectOf<U extends Union> = (
    U extends unknown ? (k: U) => void : never
  ) extends (k: infer I) => void
    ? I
    : never

  export type Overwrite<O extends object, O1 extends object> = {
      [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
  } & {};

  type _Merge<U extends object> = IntersectOf<Overwrite<U, {
      [K in keyof U]-?: At<U, K>;
  }>>;

  type Key = string | number | symbol;
  type AtBasic<O extends object, K extends Key> = K extends keyof O ? O[K] : never;
  type AtStrict<O extends object, K extends Key> = O[K & keyof O];
  type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
  export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
      1: AtStrict<O, K>;
      0: AtLoose<O, K>;
  }[strict];

  export type ComputeRaw<A extends any> = A extends Function ? A : {
    [K in keyof A]: A[K];
  } & {};

  export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
  } & {};

  type _Record<K extends keyof any, T> = {
    [P in K]: T;
  };

  // cause typescript not to expand types and preserve names
  type NoExpand<T> = T extends unknown ? T : never;

  // this type assumes the passed object is entirely optional
  type AtLeast<O extends object, K extends string> = NoExpand<
    O extends unknown
    ? | (K extends keyof O ? { [P in K]: O[P] } & O : O)
      | {[P in keyof O as P extends K ? P : never]-?: O[P]} & O
    : never>;

  type _Strict<U, _U = U> = U extends unknown ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>> : never;

  export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
  /** End Helper Types for "Merge" **/

  export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;

  /**
  A [[Boolean]]
  */
  export type Boolean = True | False

  // /**
  // 1
  // */
  export type True = 1

  /**
  0
  */
  export type False = 0

  export type Not<B extends Boolean> = {
    0: 1
    1: 0
  }[B]

  export type Extends<A1 extends any, A2 extends any> = [A1] extends [never]
    ? 0 // anything `never` is false
    : A1 extends A2
    ? 1
    : 0

  export type Has<U extends Union, U1 extends Union> = Not<
    Extends<Exclude<U1, U>, U1>
  >

  export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
      0: 0
      1: 1
    }
    1: {
      0: 1
      1: 1
    }
  }[B1][B2]

  export type Keys<U extends Union> = U extends unknown ? keyof U : never

  type Cast<A, B> = A extends B ? A : B;

  export const type: unique symbol;



  /**
   * Used by group by
   */

  export type GetScalarType<T, O> = O extends object ? {
    [P in keyof T]: P extends keyof O
      ? O[P]
      : never
  } : never

  type FieldPaths<
    T,
    U = Omit<T, '_avg' | '_sum' | '_count' | '_min' | '_max'>
  > = IsObject<T> extends True ? U : T

  type GetHavingFields<T> = {
    [K in keyof T]: Or<
      Or<Extends<'OR', K>, Extends<'AND', K>>,
      Extends<'NOT', K>
    > extends True
      ? // infer is only needed to not hit TS limit
        // based on the brilliant idea of Pierre-Antoine Mills
        // https://github.com/microsoft/TypeScript/issues/30188#issuecomment-478938437
        T[K] extends infer TK
        ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never>
        : never
      : {} extends FieldPaths<T[K]>
      ? never
      : K
  }[keyof T]

  /**
   * Convert tuple to union
   */
  type _TupleToUnion<T> = T extends (infer E)[] ? E : never
  type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>
  type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T

  /**
   * Like `Pick`, but additionally can also accept an array of keys
   */
  type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<T, MaybeTupleToUnion<K>>

  /**
   * Exclude all keys with underscores
   */
  type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T


  export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>

  type FieldRefInputType<Model, FieldType> = Model extends never ? never : FieldRef<Model, FieldType>


  export const ModelName: {
    CallSession: 'CallSession',
    CallParticipant: 'CallParticipant',
    CallSignal: 'CallSignal',
    CallOperation: 'CallOperation',
    OutboxEvent: 'OutboxEvent'
  };

  export type ModelName = (typeof ModelName)[keyof typeof ModelName]


  export type Datasources = {
    db?: Datasource
  }

  interface TypeMapCb<ClientOptions = {}> extends $Utils.Fn<{extArgs: $Extensions.InternalArgs }, $Utils.Record<string, any>> {
    returns: Prisma.TypeMap<this['params']['extArgs'], ClientOptions extends { omit: infer OmitOptions } ? OmitOptions : {}>
  }

  export type TypeMap<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> = {
    globalOmitOptions: {
      omit: GlobalOmitOptions
    }
    meta: {
      modelProps: "callSession" | "callParticipant" | "callSignal" | "callOperation" | "outboxEvent"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      CallSession: {
        payload: Prisma.$CallSessionPayload<ExtArgs>
        fields: Prisma.CallSessionFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CallSessionFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSessionPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CallSessionFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSessionPayload>
          }
          findFirst: {
            args: Prisma.CallSessionFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSessionPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CallSessionFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSessionPayload>
          }
          findMany: {
            args: Prisma.CallSessionFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSessionPayload>[]
          }
          create: {
            args: Prisma.CallSessionCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSessionPayload>
          }
          createMany: {
            args: Prisma.CallSessionCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.CallSessionCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSessionPayload>[]
          }
          delete: {
            args: Prisma.CallSessionDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSessionPayload>
          }
          update: {
            args: Prisma.CallSessionUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSessionPayload>
          }
          deleteMany: {
            args: Prisma.CallSessionDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CallSessionUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.CallSessionUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSessionPayload>[]
          }
          upsert: {
            args: Prisma.CallSessionUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSessionPayload>
          }
          aggregate: {
            args: Prisma.CallSessionAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCallSession>
          }
          groupBy: {
            args: Prisma.CallSessionGroupByArgs<ExtArgs>
            result: $Utils.Optional<CallSessionGroupByOutputType>[]
          }
          count: {
            args: Prisma.CallSessionCountArgs<ExtArgs>
            result: $Utils.Optional<CallSessionCountAggregateOutputType> | number
          }
        }
      }
      CallParticipant: {
        payload: Prisma.$CallParticipantPayload<ExtArgs>
        fields: Prisma.CallParticipantFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CallParticipantFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallParticipantPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CallParticipantFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallParticipantPayload>
          }
          findFirst: {
            args: Prisma.CallParticipantFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallParticipantPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CallParticipantFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallParticipantPayload>
          }
          findMany: {
            args: Prisma.CallParticipantFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallParticipantPayload>[]
          }
          create: {
            args: Prisma.CallParticipantCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallParticipantPayload>
          }
          createMany: {
            args: Prisma.CallParticipantCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.CallParticipantCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallParticipantPayload>[]
          }
          delete: {
            args: Prisma.CallParticipantDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallParticipantPayload>
          }
          update: {
            args: Prisma.CallParticipantUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallParticipantPayload>
          }
          deleteMany: {
            args: Prisma.CallParticipantDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CallParticipantUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.CallParticipantUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallParticipantPayload>[]
          }
          upsert: {
            args: Prisma.CallParticipantUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallParticipantPayload>
          }
          aggregate: {
            args: Prisma.CallParticipantAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCallParticipant>
          }
          groupBy: {
            args: Prisma.CallParticipantGroupByArgs<ExtArgs>
            result: $Utils.Optional<CallParticipantGroupByOutputType>[]
          }
          count: {
            args: Prisma.CallParticipantCountArgs<ExtArgs>
            result: $Utils.Optional<CallParticipantCountAggregateOutputType> | number
          }
        }
      }
      CallSignal: {
        payload: Prisma.$CallSignalPayload<ExtArgs>
        fields: Prisma.CallSignalFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CallSignalFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSignalPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CallSignalFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSignalPayload>
          }
          findFirst: {
            args: Prisma.CallSignalFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSignalPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CallSignalFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSignalPayload>
          }
          findMany: {
            args: Prisma.CallSignalFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSignalPayload>[]
          }
          create: {
            args: Prisma.CallSignalCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSignalPayload>
          }
          createMany: {
            args: Prisma.CallSignalCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.CallSignalCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSignalPayload>[]
          }
          delete: {
            args: Prisma.CallSignalDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSignalPayload>
          }
          update: {
            args: Prisma.CallSignalUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSignalPayload>
          }
          deleteMany: {
            args: Prisma.CallSignalDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CallSignalUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.CallSignalUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSignalPayload>[]
          }
          upsert: {
            args: Prisma.CallSignalUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallSignalPayload>
          }
          aggregate: {
            args: Prisma.CallSignalAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCallSignal>
          }
          groupBy: {
            args: Prisma.CallSignalGroupByArgs<ExtArgs>
            result: $Utils.Optional<CallSignalGroupByOutputType>[]
          }
          count: {
            args: Prisma.CallSignalCountArgs<ExtArgs>
            result: $Utils.Optional<CallSignalCountAggregateOutputType> | number
          }
        }
      }
      CallOperation: {
        payload: Prisma.$CallOperationPayload<ExtArgs>
        fields: Prisma.CallOperationFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CallOperationFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallOperationPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CallOperationFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallOperationPayload>
          }
          findFirst: {
            args: Prisma.CallOperationFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallOperationPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CallOperationFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallOperationPayload>
          }
          findMany: {
            args: Prisma.CallOperationFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallOperationPayload>[]
          }
          create: {
            args: Prisma.CallOperationCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallOperationPayload>
          }
          createMany: {
            args: Prisma.CallOperationCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.CallOperationCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallOperationPayload>[]
          }
          delete: {
            args: Prisma.CallOperationDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallOperationPayload>
          }
          update: {
            args: Prisma.CallOperationUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallOperationPayload>
          }
          deleteMany: {
            args: Prisma.CallOperationDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CallOperationUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.CallOperationUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallOperationPayload>[]
          }
          upsert: {
            args: Prisma.CallOperationUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CallOperationPayload>
          }
          aggregate: {
            args: Prisma.CallOperationAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCallOperation>
          }
          groupBy: {
            args: Prisma.CallOperationGroupByArgs<ExtArgs>
            result: $Utils.Optional<CallOperationGroupByOutputType>[]
          }
          count: {
            args: Prisma.CallOperationCountArgs<ExtArgs>
            result: $Utils.Optional<CallOperationCountAggregateOutputType> | number
          }
        }
      }
      OutboxEvent: {
        payload: Prisma.$OutboxEventPayload<ExtArgs>
        fields: Prisma.OutboxEventFieldRefs
        operations: {
          findUnique: {
            args: Prisma.OutboxEventFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OutboxEventPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.OutboxEventFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OutboxEventPayload>
          }
          findFirst: {
            args: Prisma.OutboxEventFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OutboxEventPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.OutboxEventFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OutboxEventPayload>
          }
          findMany: {
            args: Prisma.OutboxEventFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OutboxEventPayload>[]
          }
          create: {
            args: Prisma.OutboxEventCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OutboxEventPayload>
          }
          createMany: {
            args: Prisma.OutboxEventCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.OutboxEventCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OutboxEventPayload>[]
          }
          delete: {
            args: Prisma.OutboxEventDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OutboxEventPayload>
          }
          update: {
            args: Prisma.OutboxEventUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OutboxEventPayload>
          }
          deleteMany: {
            args: Prisma.OutboxEventDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.OutboxEventUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.OutboxEventUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OutboxEventPayload>[]
          }
          upsert: {
            args: Prisma.OutboxEventUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OutboxEventPayload>
          }
          aggregate: {
            args: Prisma.OutboxEventAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateOutboxEvent>
          }
          groupBy: {
            args: Prisma.OutboxEventGroupByArgs<ExtArgs>
            result: $Utils.Optional<OutboxEventGroupByOutputType>[]
          }
          count: {
            args: Prisma.OutboxEventCountArgs<ExtArgs>
            result: $Utils.Optional<OutboxEventCountAggregateOutputType> | number
          }
        }
      }
    }
  } & {
    other: {
      payload: any
      operations: {
        $executeRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $executeRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
        $queryRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $queryRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
      }
    }
  }
  export const defineExtension: $Extensions.ExtendsHook<"define", Prisma.TypeMapCb, $Extensions.DefaultArgs>
  export type DefaultPrismaClient = PrismaClient
  export type ErrorFormat = 'pretty' | 'colorless' | 'minimal'
  export interface PrismaClientOptions {
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasources?: Datasources
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasourceUrl?: string
    /**
     * @default "colorless"
     */
    errorFormat?: ErrorFormat
    /**
     * @example
     * ```
     * // Shorthand for `emit: 'stdout'`
     * log: ['query', 'info', 'warn', 'error']
     * 
     * // Emit as events only
     * log: [
     *   { emit: 'event', level: 'query' },
     *   { emit: 'event', level: 'info' },
     *   { emit: 'event', level: 'warn' }
     *   { emit: 'event', level: 'error' }
     * ]
     * 
     * / Emit as events and log to stdout
     * og: [
     *  { emit: 'stdout', level: 'query' },
     *  { emit: 'stdout', level: 'info' },
     *  { emit: 'stdout', level: 'warn' }
     *  { emit: 'stdout', level: 'error' }
     * 
     * ```
     * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/logging#the-log-option).
     */
    log?: (LogLevel | LogDefinition)[]
    /**
     * The default values for transactionOptions
     * maxWait ?= 2000
     * timeout ?= 5000
     */
    transactionOptions?: {
      maxWait?: number
      timeout?: number
      isolationLevel?: Prisma.TransactionIsolationLevel
    }
    /**
     * Instance of a Driver Adapter, e.g., like one provided by `@prisma/adapter-planetscale`
     */
    adapter?: runtime.SqlDriverAdapterFactory | null
    /**
     * Global configuration for omitting model fields by default.
     * 
     * @example
     * ```
     * const prisma = new PrismaClient({
     *   omit: {
     *     user: {
     *       password: true
     *     }
     *   }
     * })
     * ```
     */
    omit?: Prisma.GlobalOmitConfig
  }
  export type GlobalOmitConfig = {
    callSession?: CallSessionOmit
    callParticipant?: CallParticipantOmit
    callSignal?: CallSignalOmit
    callOperation?: CallOperationOmit
    outboxEvent?: OutboxEventOmit
  }

  /* Types for Logging */
  export type LogLevel = 'info' | 'query' | 'warn' | 'error'
  export type LogDefinition = {
    level: LogLevel
    emit: 'stdout' | 'event'
  }

  export type CheckIsLogLevel<T> = T extends LogLevel ? T : never;

  export type GetLogType<T> = CheckIsLogLevel<
    T extends LogDefinition ? T['level'] : T
  >;

  export type GetEvents<T extends any[]> = T extends Array<LogLevel | LogDefinition>
    ? GetLogType<T[number]>
    : never;

  export type QueryEvent = {
    timestamp: Date
    query: string
    params: string
    duration: number
    target: string
  }

  export type LogEvent = {
    timestamp: Date
    message: string
    target: string
  }
  /* End Types for Logging */


  export type PrismaAction =
    | 'findUnique'
    | 'findUniqueOrThrow'
    | 'findMany'
    | 'findFirst'
    | 'findFirstOrThrow'
    | 'create'
    | 'createMany'
    | 'createManyAndReturn'
    | 'update'
    | 'updateMany'
    | 'updateManyAndReturn'
    | 'upsert'
    | 'delete'
    | 'deleteMany'
    | 'executeRaw'
    | 'queryRaw'
    | 'aggregate'
    | 'count'
    | 'runCommandRaw'
    | 'findRaw'
    | 'groupBy'

  // tested in getLogLevel.test.ts
  export function getLogLevel(log: Array<LogLevel | LogDefinition>): LogLevel | undefined;

  /**
   * `PrismaClient` proxy available in interactive transactions.
   */
  export type TransactionClient = Omit<Prisma.DefaultPrismaClient, runtime.ITXClientDenyList>

  export type Datasource = {
    url?: string
  }

  /**
   * Count Types
   */


  /**
   * Count Type CallSessionCountOutputType
   */

  export type CallSessionCountOutputType = {
    participants: number
    signals: number
  }

  export type CallSessionCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    participants?: boolean | CallSessionCountOutputTypeCountParticipantsArgs
    signals?: boolean | CallSessionCountOutputTypeCountSignalsArgs
  }

  // Custom InputTypes
  /**
   * CallSessionCountOutputType without action
   */
  export type CallSessionCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSessionCountOutputType
     */
    select?: CallSessionCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * CallSessionCountOutputType without action
   */
  export type CallSessionCountOutputTypeCountParticipantsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CallParticipantWhereInput
  }

  /**
   * CallSessionCountOutputType without action
   */
  export type CallSessionCountOutputTypeCountSignalsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CallSignalWhereInput
  }


  /**
   * Models
   */

  /**
   * Model CallSession
   */

  export type AggregateCallSession = {
    _count: CallSessionCountAggregateOutputType | null
    _min: CallSessionMinAggregateOutputType | null
    _max: CallSessionMaxAggregateOutputType | null
  }

  export type CallSessionMinAggregateOutputType = {
    id: string | null
    initiatorId: string | null
    conversationId: string | null
    mode: string | null
    status: string | null
    livekitRoomName: string | null
    startedAt: Date | null
    answeredAt: Date | null
    endedAt: Date | null
    endReason: string | null
    lastHeartbeatAt: Date | null
    createdAt: Date | null
  }

  export type CallSessionMaxAggregateOutputType = {
    id: string | null
    initiatorId: string | null
    conversationId: string | null
    mode: string | null
    status: string | null
    livekitRoomName: string | null
    startedAt: Date | null
    answeredAt: Date | null
    endedAt: Date | null
    endReason: string | null
    lastHeartbeatAt: Date | null
    createdAt: Date | null
  }

  export type CallSessionCountAggregateOutputType = {
    id: number
    initiatorId: number
    conversationId: number
    mode: number
    status: number
    livekitRoomName: number
    startedAt: number
    answeredAt: number
    endedAt: number
    endReason: number
    lastHeartbeatAt: number
    createdAt: number
    _all: number
  }


  export type CallSessionMinAggregateInputType = {
    id?: true
    initiatorId?: true
    conversationId?: true
    mode?: true
    status?: true
    livekitRoomName?: true
    startedAt?: true
    answeredAt?: true
    endedAt?: true
    endReason?: true
    lastHeartbeatAt?: true
    createdAt?: true
  }

  export type CallSessionMaxAggregateInputType = {
    id?: true
    initiatorId?: true
    conversationId?: true
    mode?: true
    status?: true
    livekitRoomName?: true
    startedAt?: true
    answeredAt?: true
    endedAt?: true
    endReason?: true
    lastHeartbeatAt?: true
    createdAt?: true
  }

  export type CallSessionCountAggregateInputType = {
    id?: true
    initiatorId?: true
    conversationId?: true
    mode?: true
    status?: true
    livekitRoomName?: true
    startedAt?: true
    answeredAt?: true
    endedAt?: true
    endReason?: true
    lastHeartbeatAt?: true
    createdAt?: true
    _all?: true
  }

  export type CallSessionAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CallSession to aggregate.
     */
    where?: CallSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallSessions to fetch.
     */
    orderBy?: CallSessionOrderByWithRelationInput | CallSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CallSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallSessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned CallSessions
    **/
    _count?: true | CallSessionCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CallSessionMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CallSessionMaxAggregateInputType
  }

  export type GetCallSessionAggregateType<T extends CallSessionAggregateArgs> = {
        [P in keyof T & keyof AggregateCallSession]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCallSession[P]>
      : GetScalarType<T[P], AggregateCallSession[P]>
  }




  export type CallSessionGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CallSessionWhereInput
    orderBy?: CallSessionOrderByWithAggregationInput | CallSessionOrderByWithAggregationInput[]
    by: CallSessionScalarFieldEnum[] | CallSessionScalarFieldEnum
    having?: CallSessionScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CallSessionCountAggregateInputType | true
    _min?: CallSessionMinAggregateInputType
    _max?: CallSessionMaxAggregateInputType
  }

  export type CallSessionGroupByOutputType = {
    id: string
    initiatorId: string
    conversationId: string | null
    mode: string
    status: string
    livekitRoomName: string | null
    startedAt: Date | null
    answeredAt: Date | null
    endedAt: Date | null
    endReason: string | null
    lastHeartbeatAt: Date | null
    createdAt: Date
    _count: CallSessionCountAggregateOutputType | null
    _min: CallSessionMinAggregateOutputType | null
    _max: CallSessionMaxAggregateOutputType | null
  }

  type GetCallSessionGroupByPayload<T extends CallSessionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CallSessionGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CallSessionGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CallSessionGroupByOutputType[P]>
            : GetScalarType<T[P], CallSessionGroupByOutputType[P]>
        }
      >
    >


  export type CallSessionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    initiatorId?: boolean
    conversationId?: boolean
    mode?: boolean
    status?: boolean
    livekitRoomName?: boolean
    startedAt?: boolean
    answeredAt?: boolean
    endedAt?: boolean
    endReason?: boolean
    lastHeartbeatAt?: boolean
    createdAt?: boolean
    participants?: boolean | CallSession$participantsArgs<ExtArgs>
    signals?: boolean | CallSession$signalsArgs<ExtArgs>
    _count?: boolean | CallSessionCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["callSession"]>

  export type CallSessionSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    initiatorId?: boolean
    conversationId?: boolean
    mode?: boolean
    status?: boolean
    livekitRoomName?: boolean
    startedAt?: boolean
    answeredAt?: boolean
    endedAt?: boolean
    endReason?: boolean
    lastHeartbeatAt?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["callSession"]>

  export type CallSessionSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    initiatorId?: boolean
    conversationId?: boolean
    mode?: boolean
    status?: boolean
    livekitRoomName?: boolean
    startedAt?: boolean
    answeredAt?: boolean
    endedAt?: boolean
    endReason?: boolean
    lastHeartbeatAt?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["callSession"]>

  export type CallSessionSelectScalar = {
    id?: boolean
    initiatorId?: boolean
    conversationId?: boolean
    mode?: boolean
    status?: boolean
    livekitRoomName?: boolean
    startedAt?: boolean
    answeredAt?: boolean
    endedAt?: boolean
    endReason?: boolean
    lastHeartbeatAt?: boolean
    createdAt?: boolean
  }

  export type CallSessionOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "initiatorId" | "conversationId" | "mode" | "status" | "livekitRoomName" | "startedAt" | "answeredAt" | "endedAt" | "endReason" | "lastHeartbeatAt" | "createdAt", ExtArgs["result"]["callSession"]>
  export type CallSessionInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    participants?: boolean | CallSession$participantsArgs<ExtArgs>
    signals?: boolean | CallSession$signalsArgs<ExtArgs>
    _count?: boolean | CallSessionCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type CallSessionIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type CallSessionIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $CallSessionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "CallSession"
    objects: {
      participants: Prisma.$CallParticipantPayload<ExtArgs>[]
      signals: Prisma.$CallSignalPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      initiatorId: string
      conversationId: string | null
      mode: string
      status: string
      livekitRoomName: string | null
      startedAt: Date | null
      answeredAt: Date | null
      endedAt: Date | null
      endReason: string | null
      lastHeartbeatAt: Date | null
      createdAt: Date
    }, ExtArgs["result"]["callSession"]>
    composites: {}
  }

  type CallSessionGetPayload<S extends boolean | null | undefined | CallSessionDefaultArgs> = $Result.GetResult<Prisma.$CallSessionPayload, S>

  type CallSessionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CallSessionFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CallSessionCountAggregateInputType | true
    }

  export interface CallSessionDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['CallSession'], meta: { name: 'CallSession' } }
    /**
     * Find zero or one CallSession that matches the filter.
     * @param {CallSessionFindUniqueArgs} args - Arguments to find a CallSession
     * @example
     * // Get one CallSession
     * const callSession = await prisma.callSession.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CallSessionFindUniqueArgs>(args: SelectSubset<T, CallSessionFindUniqueArgs<ExtArgs>>): Prisma__CallSessionClient<$Result.GetResult<Prisma.$CallSessionPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one CallSession that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CallSessionFindUniqueOrThrowArgs} args - Arguments to find a CallSession
     * @example
     * // Get one CallSession
     * const callSession = await prisma.callSession.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CallSessionFindUniqueOrThrowArgs>(args: SelectSubset<T, CallSessionFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CallSessionClient<$Result.GetResult<Prisma.$CallSessionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CallSession that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallSessionFindFirstArgs} args - Arguments to find a CallSession
     * @example
     * // Get one CallSession
     * const callSession = await prisma.callSession.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CallSessionFindFirstArgs>(args?: SelectSubset<T, CallSessionFindFirstArgs<ExtArgs>>): Prisma__CallSessionClient<$Result.GetResult<Prisma.$CallSessionPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CallSession that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallSessionFindFirstOrThrowArgs} args - Arguments to find a CallSession
     * @example
     * // Get one CallSession
     * const callSession = await prisma.callSession.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CallSessionFindFirstOrThrowArgs>(args?: SelectSubset<T, CallSessionFindFirstOrThrowArgs<ExtArgs>>): Prisma__CallSessionClient<$Result.GetResult<Prisma.$CallSessionPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more CallSessions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallSessionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all CallSessions
     * const callSessions = await prisma.callSession.findMany()
     * 
     * // Get first 10 CallSessions
     * const callSessions = await prisma.callSession.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const callSessionWithIdOnly = await prisma.callSession.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends CallSessionFindManyArgs>(args?: SelectSubset<T, CallSessionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CallSessionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a CallSession.
     * @param {CallSessionCreateArgs} args - Arguments to create a CallSession.
     * @example
     * // Create one CallSession
     * const CallSession = await prisma.callSession.create({
     *   data: {
     *     // ... data to create a CallSession
     *   }
     * })
     * 
     */
    create<T extends CallSessionCreateArgs>(args: SelectSubset<T, CallSessionCreateArgs<ExtArgs>>): Prisma__CallSessionClient<$Result.GetResult<Prisma.$CallSessionPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many CallSessions.
     * @param {CallSessionCreateManyArgs} args - Arguments to create many CallSessions.
     * @example
     * // Create many CallSessions
     * const callSession = await prisma.callSession.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CallSessionCreateManyArgs>(args?: SelectSubset<T, CallSessionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many CallSessions and returns the data saved in the database.
     * @param {CallSessionCreateManyAndReturnArgs} args - Arguments to create many CallSessions.
     * @example
     * // Create many CallSessions
     * const callSession = await prisma.callSession.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many CallSessions and only return the `id`
     * const callSessionWithIdOnly = await prisma.callSession.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends CallSessionCreateManyAndReturnArgs>(args?: SelectSubset<T, CallSessionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CallSessionPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a CallSession.
     * @param {CallSessionDeleteArgs} args - Arguments to delete one CallSession.
     * @example
     * // Delete one CallSession
     * const CallSession = await prisma.callSession.delete({
     *   where: {
     *     // ... filter to delete one CallSession
     *   }
     * })
     * 
     */
    delete<T extends CallSessionDeleteArgs>(args: SelectSubset<T, CallSessionDeleteArgs<ExtArgs>>): Prisma__CallSessionClient<$Result.GetResult<Prisma.$CallSessionPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one CallSession.
     * @param {CallSessionUpdateArgs} args - Arguments to update one CallSession.
     * @example
     * // Update one CallSession
     * const callSession = await prisma.callSession.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CallSessionUpdateArgs>(args: SelectSubset<T, CallSessionUpdateArgs<ExtArgs>>): Prisma__CallSessionClient<$Result.GetResult<Prisma.$CallSessionPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more CallSessions.
     * @param {CallSessionDeleteManyArgs} args - Arguments to filter CallSessions to delete.
     * @example
     * // Delete a few CallSessions
     * const { count } = await prisma.callSession.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CallSessionDeleteManyArgs>(args?: SelectSubset<T, CallSessionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CallSessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallSessionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many CallSessions
     * const callSession = await prisma.callSession.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CallSessionUpdateManyArgs>(args: SelectSubset<T, CallSessionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CallSessions and returns the data updated in the database.
     * @param {CallSessionUpdateManyAndReturnArgs} args - Arguments to update many CallSessions.
     * @example
     * // Update many CallSessions
     * const callSession = await prisma.callSession.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more CallSessions and only return the `id`
     * const callSessionWithIdOnly = await prisma.callSession.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends CallSessionUpdateManyAndReturnArgs>(args: SelectSubset<T, CallSessionUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CallSessionPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one CallSession.
     * @param {CallSessionUpsertArgs} args - Arguments to update or create a CallSession.
     * @example
     * // Update or create a CallSession
     * const callSession = await prisma.callSession.upsert({
     *   create: {
     *     // ... data to create a CallSession
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the CallSession we want to update
     *   }
     * })
     */
    upsert<T extends CallSessionUpsertArgs>(args: SelectSubset<T, CallSessionUpsertArgs<ExtArgs>>): Prisma__CallSessionClient<$Result.GetResult<Prisma.$CallSessionPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of CallSessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallSessionCountArgs} args - Arguments to filter CallSessions to count.
     * @example
     * // Count the number of CallSessions
     * const count = await prisma.callSession.count({
     *   where: {
     *     // ... the filter for the CallSessions we want to count
     *   }
     * })
    **/
    count<T extends CallSessionCountArgs>(
      args?: Subset<T, CallSessionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CallSessionCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a CallSession.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallSessionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends CallSessionAggregateArgs>(args: Subset<T, CallSessionAggregateArgs>): Prisma.PrismaPromise<GetCallSessionAggregateType<T>>

    /**
     * Group by CallSession.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallSessionGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends CallSessionGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CallSessionGroupByArgs['orderBy'] }
        : { orderBy?: CallSessionGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, CallSessionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCallSessionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the CallSession model
   */
  readonly fields: CallSessionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for CallSession.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CallSessionClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    participants<T extends CallSession$participantsArgs<ExtArgs> = {}>(args?: Subset<T, CallSession$participantsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CallParticipantPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    signals<T extends CallSession$signalsArgs<ExtArgs> = {}>(args?: Subset<T, CallSession$signalsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CallSignalPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the CallSession model
   */
  interface CallSessionFieldRefs {
    readonly id: FieldRef<"CallSession", 'String'>
    readonly initiatorId: FieldRef<"CallSession", 'String'>
    readonly conversationId: FieldRef<"CallSession", 'String'>
    readonly mode: FieldRef<"CallSession", 'String'>
    readonly status: FieldRef<"CallSession", 'String'>
    readonly livekitRoomName: FieldRef<"CallSession", 'String'>
    readonly startedAt: FieldRef<"CallSession", 'DateTime'>
    readonly answeredAt: FieldRef<"CallSession", 'DateTime'>
    readonly endedAt: FieldRef<"CallSession", 'DateTime'>
    readonly endReason: FieldRef<"CallSession", 'String'>
    readonly lastHeartbeatAt: FieldRef<"CallSession", 'DateTime'>
    readonly createdAt: FieldRef<"CallSession", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * CallSession findUnique
   */
  export type CallSessionFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSession
     */
    select?: CallSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSession
     */
    omit?: CallSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSessionInclude<ExtArgs> | null
    /**
     * Filter, which CallSession to fetch.
     */
    where: CallSessionWhereUniqueInput
  }

  /**
   * CallSession findUniqueOrThrow
   */
  export type CallSessionFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSession
     */
    select?: CallSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSession
     */
    omit?: CallSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSessionInclude<ExtArgs> | null
    /**
     * Filter, which CallSession to fetch.
     */
    where: CallSessionWhereUniqueInput
  }

  /**
   * CallSession findFirst
   */
  export type CallSessionFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSession
     */
    select?: CallSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSession
     */
    omit?: CallSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSessionInclude<ExtArgs> | null
    /**
     * Filter, which CallSession to fetch.
     */
    where?: CallSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallSessions to fetch.
     */
    orderBy?: CallSessionOrderByWithRelationInput | CallSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CallSessions.
     */
    cursor?: CallSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallSessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CallSessions.
     */
    distinct?: CallSessionScalarFieldEnum | CallSessionScalarFieldEnum[]
  }

  /**
   * CallSession findFirstOrThrow
   */
  export type CallSessionFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSession
     */
    select?: CallSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSession
     */
    omit?: CallSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSessionInclude<ExtArgs> | null
    /**
     * Filter, which CallSession to fetch.
     */
    where?: CallSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallSessions to fetch.
     */
    orderBy?: CallSessionOrderByWithRelationInput | CallSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CallSessions.
     */
    cursor?: CallSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallSessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CallSessions.
     */
    distinct?: CallSessionScalarFieldEnum | CallSessionScalarFieldEnum[]
  }

  /**
   * CallSession findMany
   */
  export type CallSessionFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSession
     */
    select?: CallSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSession
     */
    omit?: CallSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSessionInclude<ExtArgs> | null
    /**
     * Filter, which CallSessions to fetch.
     */
    where?: CallSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallSessions to fetch.
     */
    orderBy?: CallSessionOrderByWithRelationInput | CallSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing CallSessions.
     */
    cursor?: CallSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallSessions.
     */
    skip?: number
    distinct?: CallSessionScalarFieldEnum | CallSessionScalarFieldEnum[]
  }

  /**
   * CallSession create
   */
  export type CallSessionCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSession
     */
    select?: CallSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSession
     */
    omit?: CallSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSessionInclude<ExtArgs> | null
    /**
     * The data needed to create a CallSession.
     */
    data: XOR<CallSessionCreateInput, CallSessionUncheckedCreateInput>
  }

  /**
   * CallSession createMany
   */
  export type CallSessionCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many CallSessions.
     */
    data: CallSessionCreateManyInput | CallSessionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CallSession createManyAndReturn
   */
  export type CallSessionCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSession
     */
    select?: CallSessionSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CallSession
     */
    omit?: CallSessionOmit<ExtArgs> | null
    /**
     * The data used to create many CallSessions.
     */
    data: CallSessionCreateManyInput | CallSessionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CallSession update
   */
  export type CallSessionUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSession
     */
    select?: CallSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSession
     */
    omit?: CallSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSessionInclude<ExtArgs> | null
    /**
     * The data needed to update a CallSession.
     */
    data: XOR<CallSessionUpdateInput, CallSessionUncheckedUpdateInput>
    /**
     * Choose, which CallSession to update.
     */
    where: CallSessionWhereUniqueInput
  }

  /**
   * CallSession updateMany
   */
  export type CallSessionUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update CallSessions.
     */
    data: XOR<CallSessionUpdateManyMutationInput, CallSessionUncheckedUpdateManyInput>
    /**
     * Filter which CallSessions to update
     */
    where?: CallSessionWhereInput
    /**
     * Limit how many CallSessions to update.
     */
    limit?: number
  }

  /**
   * CallSession updateManyAndReturn
   */
  export type CallSessionUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSession
     */
    select?: CallSessionSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CallSession
     */
    omit?: CallSessionOmit<ExtArgs> | null
    /**
     * The data used to update CallSessions.
     */
    data: XOR<CallSessionUpdateManyMutationInput, CallSessionUncheckedUpdateManyInput>
    /**
     * Filter which CallSessions to update
     */
    where?: CallSessionWhereInput
    /**
     * Limit how many CallSessions to update.
     */
    limit?: number
  }

  /**
   * CallSession upsert
   */
  export type CallSessionUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSession
     */
    select?: CallSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSession
     */
    omit?: CallSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSessionInclude<ExtArgs> | null
    /**
     * The filter to search for the CallSession to update in case it exists.
     */
    where: CallSessionWhereUniqueInput
    /**
     * In case the CallSession found by the `where` argument doesn't exist, create a new CallSession with this data.
     */
    create: XOR<CallSessionCreateInput, CallSessionUncheckedCreateInput>
    /**
     * In case the CallSession was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CallSessionUpdateInput, CallSessionUncheckedUpdateInput>
  }

  /**
   * CallSession delete
   */
  export type CallSessionDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSession
     */
    select?: CallSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSession
     */
    omit?: CallSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSessionInclude<ExtArgs> | null
    /**
     * Filter which CallSession to delete.
     */
    where: CallSessionWhereUniqueInput
  }

  /**
   * CallSession deleteMany
   */
  export type CallSessionDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CallSessions to delete
     */
    where?: CallSessionWhereInput
    /**
     * Limit how many CallSessions to delete.
     */
    limit?: number
  }

  /**
   * CallSession.participants
   */
  export type CallSession$participantsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallParticipant
     */
    select?: CallParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallParticipant
     */
    omit?: CallParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallParticipantInclude<ExtArgs> | null
    where?: CallParticipantWhereInput
    orderBy?: CallParticipantOrderByWithRelationInput | CallParticipantOrderByWithRelationInput[]
    cursor?: CallParticipantWhereUniqueInput
    take?: number
    skip?: number
    distinct?: CallParticipantScalarFieldEnum | CallParticipantScalarFieldEnum[]
  }

  /**
   * CallSession.signals
   */
  export type CallSession$signalsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSignal
     */
    select?: CallSignalSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSignal
     */
    omit?: CallSignalOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSignalInclude<ExtArgs> | null
    where?: CallSignalWhereInput
    orderBy?: CallSignalOrderByWithRelationInput | CallSignalOrderByWithRelationInput[]
    cursor?: CallSignalWhereUniqueInput
    take?: number
    skip?: number
    distinct?: CallSignalScalarFieldEnum | CallSignalScalarFieldEnum[]
  }

  /**
   * CallSession without action
   */
  export type CallSessionDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSession
     */
    select?: CallSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSession
     */
    omit?: CallSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSessionInclude<ExtArgs> | null
  }


  /**
   * Model CallParticipant
   */

  export type AggregateCallParticipant = {
    _count: CallParticipantCountAggregateOutputType | null
    _min: CallParticipantMinAggregateOutputType | null
    _max: CallParticipantMaxAggregateOutputType | null
  }

  export type CallParticipantMinAggregateOutputType = {
    callId: string | null
    userId: string | null
    state: string | null
    joinedAt: Date | null
    leftAt: Date | null
  }

  export type CallParticipantMaxAggregateOutputType = {
    callId: string | null
    userId: string | null
    state: string | null
    joinedAt: Date | null
    leftAt: Date | null
  }

  export type CallParticipantCountAggregateOutputType = {
    callId: number
    userId: number
    state: number
    joinedAt: number
    leftAt: number
    _all: number
  }


  export type CallParticipantMinAggregateInputType = {
    callId?: true
    userId?: true
    state?: true
    joinedAt?: true
    leftAt?: true
  }

  export type CallParticipantMaxAggregateInputType = {
    callId?: true
    userId?: true
    state?: true
    joinedAt?: true
    leftAt?: true
  }

  export type CallParticipantCountAggregateInputType = {
    callId?: true
    userId?: true
    state?: true
    joinedAt?: true
    leftAt?: true
    _all?: true
  }

  export type CallParticipantAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CallParticipant to aggregate.
     */
    where?: CallParticipantWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallParticipants to fetch.
     */
    orderBy?: CallParticipantOrderByWithRelationInput | CallParticipantOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CallParticipantWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallParticipants from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallParticipants.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned CallParticipants
    **/
    _count?: true | CallParticipantCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CallParticipantMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CallParticipantMaxAggregateInputType
  }

  export type GetCallParticipantAggregateType<T extends CallParticipantAggregateArgs> = {
        [P in keyof T & keyof AggregateCallParticipant]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCallParticipant[P]>
      : GetScalarType<T[P], AggregateCallParticipant[P]>
  }




  export type CallParticipantGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CallParticipantWhereInput
    orderBy?: CallParticipantOrderByWithAggregationInput | CallParticipantOrderByWithAggregationInput[]
    by: CallParticipantScalarFieldEnum[] | CallParticipantScalarFieldEnum
    having?: CallParticipantScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CallParticipantCountAggregateInputType | true
    _min?: CallParticipantMinAggregateInputType
    _max?: CallParticipantMaxAggregateInputType
  }

  export type CallParticipantGroupByOutputType = {
    callId: string
    userId: string
    state: string
    joinedAt: Date | null
    leftAt: Date | null
    _count: CallParticipantCountAggregateOutputType | null
    _min: CallParticipantMinAggregateOutputType | null
    _max: CallParticipantMaxAggregateOutputType | null
  }

  type GetCallParticipantGroupByPayload<T extends CallParticipantGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CallParticipantGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CallParticipantGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CallParticipantGroupByOutputType[P]>
            : GetScalarType<T[P], CallParticipantGroupByOutputType[P]>
        }
      >
    >


  export type CallParticipantSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    callId?: boolean
    userId?: boolean
    state?: boolean
    joinedAt?: boolean
    leftAt?: boolean
    call?: boolean | CallSessionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["callParticipant"]>

  export type CallParticipantSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    callId?: boolean
    userId?: boolean
    state?: boolean
    joinedAt?: boolean
    leftAt?: boolean
    call?: boolean | CallSessionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["callParticipant"]>

  export type CallParticipantSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    callId?: boolean
    userId?: boolean
    state?: boolean
    joinedAt?: boolean
    leftAt?: boolean
    call?: boolean | CallSessionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["callParticipant"]>

  export type CallParticipantSelectScalar = {
    callId?: boolean
    userId?: boolean
    state?: boolean
    joinedAt?: boolean
    leftAt?: boolean
  }

  export type CallParticipantOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"callId" | "userId" | "state" | "joinedAt" | "leftAt", ExtArgs["result"]["callParticipant"]>
  export type CallParticipantInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    call?: boolean | CallSessionDefaultArgs<ExtArgs>
  }
  export type CallParticipantIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    call?: boolean | CallSessionDefaultArgs<ExtArgs>
  }
  export type CallParticipantIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    call?: boolean | CallSessionDefaultArgs<ExtArgs>
  }

  export type $CallParticipantPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "CallParticipant"
    objects: {
      call: Prisma.$CallSessionPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      callId: string
      userId: string
      state: string
      joinedAt: Date | null
      leftAt: Date | null
    }, ExtArgs["result"]["callParticipant"]>
    composites: {}
  }

  type CallParticipantGetPayload<S extends boolean | null | undefined | CallParticipantDefaultArgs> = $Result.GetResult<Prisma.$CallParticipantPayload, S>

  type CallParticipantCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CallParticipantFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CallParticipantCountAggregateInputType | true
    }

  export interface CallParticipantDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['CallParticipant'], meta: { name: 'CallParticipant' } }
    /**
     * Find zero or one CallParticipant that matches the filter.
     * @param {CallParticipantFindUniqueArgs} args - Arguments to find a CallParticipant
     * @example
     * // Get one CallParticipant
     * const callParticipant = await prisma.callParticipant.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CallParticipantFindUniqueArgs>(args: SelectSubset<T, CallParticipantFindUniqueArgs<ExtArgs>>): Prisma__CallParticipantClient<$Result.GetResult<Prisma.$CallParticipantPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one CallParticipant that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CallParticipantFindUniqueOrThrowArgs} args - Arguments to find a CallParticipant
     * @example
     * // Get one CallParticipant
     * const callParticipant = await prisma.callParticipant.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CallParticipantFindUniqueOrThrowArgs>(args: SelectSubset<T, CallParticipantFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CallParticipantClient<$Result.GetResult<Prisma.$CallParticipantPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CallParticipant that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallParticipantFindFirstArgs} args - Arguments to find a CallParticipant
     * @example
     * // Get one CallParticipant
     * const callParticipant = await prisma.callParticipant.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CallParticipantFindFirstArgs>(args?: SelectSubset<T, CallParticipantFindFirstArgs<ExtArgs>>): Prisma__CallParticipantClient<$Result.GetResult<Prisma.$CallParticipantPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CallParticipant that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallParticipantFindFirstOrThrowArgs} args - Arguments to find a CallParticipant
     * @example
     * // Get one CallParticipant
     * const callParticipant = await prisma.callParticipant.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CallParticipantFindFirstOrThrowArgs>(args?: SelectSubset<T, CallParticipantFindFirstOrThrowArgs<ExtArgs>>): Prisma__CallParticipantClient<$Result.GetResult<Prisma.$CallParticipantPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more CallParticipants that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallParticipantFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all CallParticipants
     * const callParticipants = await prisma.callParticipant.findMany()
     * 
     * // Get first 10 CallParticipants
     * const callParticipants = await prisma.callParticipant.findMany({ take: 10 })
     * 
     * // Only select the `callId`
     * const callParticipantWithCallIdOnly = await prisma.callParticipant.findMany({ select: { callId: true } })
     * 
     */
    findMany<T extends CallParticipantFindManyArgs>(args?: SelectSubset<T, CallParticipantFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CallParticipantPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a CallParticipant.
     * @param {CallParticipantCreateArgs} args - Arguments to create a CallParticipant.
     * @example
     * // Create one CallParticipant
     * const CallParticipant = await prisma.callParticipant.create({
     *   data: {
     *     // ... data to create a CallParticipant
     *   }
     * })
     * 
     */
    create<T extends CallParticipantCreateArgs>(args: SelectSubset<T, CallParticipantCreateArgs<ExtArgs>>): Prisma__CallParticipantClient<$Result.GetResult<Prisma.$CallParticipantPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many CallParticipants.
     * @param {CallParticipantCreateManyArgs} args - Arguments to create many CallParticipants.
     * @example
     * // Create many CallParticipants
     * const callParticipant = await prisma.callParticipant.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CallParticipantCreateManyArgs>(args?: SelectSubset<T, CallParticipantCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many CallParticipants and returns the data saved in the database.
     * @param {CallParticipantCreateManyAndReturnArgs} args - Arguments to create many CallParticipants.
     * @example
     * // Create many CallParticipants
     * const callParticipant = await prisma.callParticipant.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many CallParticipants and only return the `callId`
     * const callParticipantWithCallIdOnly = await prisma.callParticipant.createManyAndReturn({
     *   select: { callId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends CallParticipantCreateManyAndReturnArgs>(args?: SelectSubset<T, CallParticipantCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CallParticipantPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a CallParticipant.
     * @param {CallParticipantDeleteArgs} args - Arguments to delete one CallParticipant.
     * @example
     * // Delete one CallParticipant
     * const CallParticipant = await prisma.callParticipant.delete({
     *   where: {
     *     // ... filter to delete one CallParticipant
     *   }
     * })
     * 
     */
    delete<T extends CallParticipantDeleteArgs>(args: SelectSubset<T, CallParticipantDeleteArgs<ExtArgs>>): Prisma__CallParticipantClient<$Result.GetResult<Prisma.$CallParticipantPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one CallParticipant.
     * @param {CallParticipantUpdateArgs} args - Arguments to update one CallParticipant.
     * @example
     * // Update one CallParticipant
     * const callParticipant = await prisma.callParticipant.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CallParticipantUpdateArgs>(args: SelectSubset<T, CallParticipantUpdateArgs<ExtArgs>>): Prisma__CallParticipantClient<$Result.GetResult<Prisma.$CallParticipantPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more CallParticipants.
     * @param {CallParticipantDeleteManyArgs} args - Arguments to filter CallParticipants to delete.
     * @example
     * // Delete a few CallParticipants
     * const { count } = await prisma.callParticipant.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CallParticipantDeleteManyArgs>(args?: SelectSubset<T, CallParticipantDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CallParticipants.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallParticipantUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many CallParticipants
     * const callParticipant = await prisma.callParticipant.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CallParticipantUpdateManyArgs>(args: SelectSubset<T, CallParticipantUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CallParticipants and returns the data updated in the database.
     * @param {CallParticipantUpdateManyAndReturnArgs} args - Arguments to update many CallParticipants.
     * @example
     * // Update many CallParticipants
     * const callParticipant = await prisma.callParticipant.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more CallParticipants and only return the `callId`
     * const callParticipantWithCallIdOnly = await prisma.callParticipant.updateManyAndReturn({
     *   select: { callId: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends CallParticipantUpdateManyAndReturnArgs>(args: SelectSubset<T, CallParticipantUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CallParticipantPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one CallParticipant.
     * @param {CallParticipantUpsertArgs} args - Arguments to update or create a CallParticipant.
     * @example
     * // Update or create a CallParticipant
     * const callParticipant = await prisma.callParticipant.upsert({
     *   create: {
     *     // ... data to create a CallParticipant
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the CallParticipant we want to update
     *   }
     * })
     */
    upsert<T extends CallParticipantUpsertArgs>(args: SelectSubset<T, CallParticipantUpsertArgs<ExtArgs>>): Prisma__CallParticipantClient<$Result.GetResult<Prisma.$CallParticipantPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of CallParticipants.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallParticipantCountArgs} args - Arguments to filter CallParticipants to count.
     * @example
     * // Count the number of CallParticipants
     * const count = await prisma.callParticipant.count({
     *   where: {
     *     // ... the filter for the CallParticipants we want to count
     *   }
     * })
    **/
    count<T extends CallParticipantCountArgs>(
      args?: Subset<T, CallParticipantCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CallParticipantCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a CallParticipant.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallParticipantAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends CallParticipantAggregateArgs>(args: Subset<T, CallParticipantAggregateArgs>): Prisma.PrismaPromise<GetCallParticipantAggregateType<T>>

    /**
     * Group by CallParticipant.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallParticipantGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends CallParticipantGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CallParticipantGroupByArgs['orderBy'] }
        : { orderBy?: CallParticipantGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, CallParticipantGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCallParticipantGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the CallParticipant model
   */
  readonly fields: CallParticipantFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for CallParticipant.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CallParticipantClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    call<T extends CallSessionDefaultArgs<ExtArgs> = {}>(args?: Subset<T, CallSessionDefaultArgs<ExtArgs>>): Prisma__CallSessionClient<$Result.GetResult<Prisma.$CallSessionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the CallParticipant model
   */
  interface CallParticipantFieldRefs {
    readonly callId: FieldRef<"CallParticipant", 'String'>
    readonly userId: FieldRef<"CallParticipant", 'String'>
    readonly state: FieldRef<"CallParticipant", 'String'>
    readonly joinedAt: FieldRef<"CallParticipant", 'DateTime'>
    readonly leftAt: FieldRef<"CallParticipant", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * CallParticipant findUnique
   */
  export type CallParticipantFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallParticipant
     */
    select?: CallParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallParticipant
     */
    omit?: CallParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallParticipantInclude<ExtArgs> | null
    /**
     * Filter, which CallParticipant to fetch.
     */
    where: CallParticipantWhereUniqueInput
  }

  /**
   * CallParticipant findUniqueOrThrow
   */
  export type CallParticipantFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallParticipant
     */
    select?: CallParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallParticipant
     */
    omit?: CallParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallParticipantInclude<ExtArgs> | null
    /**
     * Filter, which CallParticipant to fetch.
     */
    where: CallParticipantWhereUniqueInput
  }

  /**
   * CallParticipant findFirst
   */
  export type CallParticipantFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallParticipant
     */
    select?: CallParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallParticipant
     */
    omit?: CallParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallParticipantInclude<ExtArgs> | null
    /**
     * Filter, which CallParticipant to fetch.
     */
    where?: CallParticipantWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallParticipants to fetch.
     */
    orderBy?: CallParticipantOrderByWithRelationInput | CallParticipantOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CallParticipants.
     */
    cursor?: CallParticipantWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallParticipants from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallParticipants.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CallParticipants.
     */
    distinct?: CallParticipantScalarFieldEnum | CallParticipantScalarFieldEnum[]
  }

  /**
   * CallParticipant findFirstOrThrow
   */
  export type CallParticipantFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallParticipant
     */
    select?: CallParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallParticipant
     */
    omit?: CallParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallParticipantInclude<ExtArgs> | null
    /**
     * Filter, which CallParticipant to fetch.
     */
    where?: CallParticipantWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallParticipants to fetch.
     */
    orderBy?: CallParticipantOrderByWithRelationInput | CallParticipantOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CallParticipants.
     */
    cursor?: CallParticipantWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallParticipants from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallParticipants.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CallParticipants.
     */
    distinct?: CallParticipantScalarFieldEnum | CallParticipantScalarFieldEnum[]
  }

  /**
   * CallParticipant findMany
   */
  export type CallParticipantFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallParticipant
     */
    select?: CallParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallParticipant
     */
    omit?: CallParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallParticipantInclude<ExtArgs> | null
    /**
     * Filter, which CallParticipants to fetch.
     */
    where?: CallParticipantWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallParticipants to fetch.
     */
    orderBy?: CallParticipantOrderByWithRelationInput | CallParticipantOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing CallParticipants.
     */
    cursor?: CallParticipantWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallParticipants from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallParticipants.
     */
    skip?: number
    distinct?: CallParticipantScalarFieldEnum | CallParticipantScalarFieldEnum[]
  }

  /**
   * CallParticipant create
   */
  export type CallParticipantCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallParticipant
     */
    select?: CallParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallParticipant
     */
    omit?: CallParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallParticipantInclude<ExtArgs> | null
    /**
     * The data needed to create a CallParticipant.
     */
    data: XOR<CallParticipantCreateInput, CallParticipantUncheckedCreateInput>
  }

  /**
   * CallParticipant createMany
   */
  export type CallParticipantCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many CallParticipants.
     */
    data: CallParticipantCreateManyInput | CallParticipantCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CallParticipant createManyAndReturn
   */
  export type CallParticipantCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallParticipant
     */
    select?: CallParticipantSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CallParticipant
     */
    omit?: CallParticipantOmit<ExtArgs> | null
    /**
     * The data used to create many CallParticipants.
     */
    data: CallParticipantCreateManyInput | CallParticipantCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallParticipantIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * CallParticipant update
   */
  export type CallParticipantUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallParticipant
     */
    select?: CallParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallParticipant
     */
    omit?: CallParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallParticipantInclude<ExtArgs> | null
    /**
     * The data needed to update a CallParticipant.
     */
    data: XOR<CallParticipantUpdateInput, CallParticipantUncheckedUpdateInput>
    /**
     * Choose, which CallParticipant to update.
     */
    where: CallParticipantWhereUniqueInput
  }

  /**
   * CallParticipant updateMany
   */
  export type CallParticipantUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update CallParticipants.
     */
    data: XOR<CallParticipantUpdateManyMutationInput, CallParticipantUncheckedUpdateManyInput>
    /**
     * Filter which CallParticipants to update
     */
    where?: CallParticipantWhereInput
    /**
     * Limit how many CallParticipants to update.
     */
    limit?: number
  }

  /**
   * CallParticipant updateManyAndReturn
   */
  export type CallParticipantUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallParticipant
     */
    select?: CallParticipantSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CallParticipant
     */
    omit?: CallParticipantOmit<ExtArgs> | null
    /**
     * The data used to update CallParticipants.
     */
    data: XOR<CallParticipantUpdateManyMutationInput, CallParticipantUncheckedUpdateManyInput>
    /**
     * Filter which CallParticipants to update
     */
    where?: CallParticipantWhereInput
    /**
     * Limit how many CallParticipants to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallParticipantIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * CallParticipant upsert
   */
  export type CallParticipantUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallParticipant
     */
    select?: CallParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallParticipant
     */
    omit?: CallParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallParticipantInclude<ExtArgs> | null
    /**
     * The filter to search for the CallParticipant to update in case it exists.
     */
    where: CallParticipantWhereUniqueInput
    /**
     * In case the CallParticipant found by the `where` argument doesn't exist, create a new CallParticipant with this data.
     */
    create: XOR<CallParticipantCreateInput, CallParticipantUncheckedCreateInput>
    /**
     * In case the CallParticipant was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CallParticipantUpdateInput, CallParticipantUncheckedUpdateInput>
  }

  /**
   * CallParticipant delete
   */
  export type CallParticipantDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallParticipant
     */
    select?: CallParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallParticipant
     */
    omit?: CallParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallParticipantInclude<ExtArgs> | null
    /**
     * Filter which CallParticipant to delete.
     */
    where: CallParticipantWhereUniqueInput
  }

  /**
   * CallParticipant deleteMany
   */
  export type CallParticipantDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CallParticipants to delete
     */
    where?: CallParticipantWhereInput
    /**
     * Limit how many CallParticipants to delete.
     */
    limit?: number
  }

  /**
   * CallParticipant without action
   */
  export type CallParticipantDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallParticipant
     */
    select?: CallParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallParticipant
     */
    omit?: CallParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallParticipantInclude<ExtArgs> | null
  }


  /**
   * Model CallSignal
   */

  export type AggregateCallSignal = {
    _count: CallSignalCountAggregateOutputType | null
    _min: CallSignalMinAggregateOutputType | null
    _max: CallSignalMaxAggregateOutputType | null
  }

  export type CallSignalMinAggregateOutputType = {
    id: string | null
    callId: string | null
    senderId: string | null
    kind: string | null
    createdAt: Date | null
  }

  export type CallSignalMaxAggregateOutputType = {
    id: string | null
    callId: string | null
    senderId: string | null
    kind: string | null
    createdAt: Date | null
  }

  export type CallSignalCountAggregateOutputType = {
    id: number
    callId: number
    senderId: number
    kind: number
    payload: number
    createdAt: number
    _all: number
  }


  export type CallSignalMinAggregateInputType = {
    id?: true
    callId?: true
    senderId?: true
    kind?: true
    createdAt?: true
  }

  export type CallSignalMaxAggregateInputType = {
    id?: true
    callId?: true
    senderId?: true
    kind?: true
    createdAt?: true
  }

  export type CallSignalCountAggregateInputType = {
    id?: true
    callId?: true
    senderId?: true
    kind?: true
    payload?: true
    createdAt?: true
    _all?: true
  }

  export type CallSignalAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CallSignal to aggregate.
     */
    where?: CallSignalWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallSignals to fetch.
     */
    orderBy?: CallSignalOrderByWithRelationInput | CallSignalOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CallSignalWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallSignals from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallSignals.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned CallSignals
    **/
    _count?: true | CallSignalCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CallSignalMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CallSignalMaxAggregateInputType
  }

  export type GetCallSignalAggregateType<T extends CallSignalAggregateArgs> = {
        [P in keyof T & keyof AggregateCallSignal]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCallSignal[P]>
      : GetScalarType<T[P], AggregateCallSignal[P]>
  }




  export type CallSignalGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CallSignalWhereInput
    orderBy?: CallSignalOrderByWithAggregationInput | CallSignalOrderByWithAggregationInput[]
    by: CallSignalScalarFieldEnum[] | CallSignalScalarFieldEnum
    having?: CallSignalScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CallSignalCountAggregateInputType | true
    _min?: CallSignalMinAggregateInputType
    _max?: CallSignalMaxAggregateInputType
  }

  export type CallSignalGroupByOutputType = {
    id: string
    callId: string
    senderId: string
    kind: string
    payload: JsonValue
    createdAt: Date
    _count: CallSignalCountAggregateOutputType | null
    _min: CallSignalMinAggregateOutputType | null
    _max: CallSignalMaxAggregateOutputType | null
  }

  type GetCallSignalGroupByPayload<T extends CallSignalGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CallSignalGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CallSignalGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CallSignalGroupByOutputType[P]>
            : GetScalarType<T[P], CallSignalGroupByOutputType[P]>
        }
      >
    >


  export type CallSignalSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    callId?: boolean
    senderId?: boolean
    kind?: boolean
    payload?: boolean
    createdAt?: boolean
    call?: boolean | CallSessionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["callSignal"]>

  export type CallSignalSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    callId?: boolean
    senderId?: boolean
    kind?: boolean
    payload?: boolean
    createdAt?: boolean
    call?: boolean | CallSessionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["callSignal"]>

  export type CallSignalSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    callId?: boolean
    senderId?: boolean
    kind?: boolean
    payload?: boolean
    createdAt?: boolean
    call?: boolean | CallSessionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["callSignal"]>

  export type CallSignalSelectScalar = {
    id?: boolean
    callId?: boolean
    senderId?: boolean
    kind?: boolean
    payload?: boolean
    createdAt?: boolean
  }

  export type CallSignalOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "callId" | "senderId" | "kind" | "payload" | "createdAt", ExtArgs["result"]["callSignal"]>
  export type CallSignalInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    call?: boolean | CallSessionDefaultArgs<ExtArgs>
  }
  export type CallSignalIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    call?: boolean | CallSessionDefaultArgs<ExtArgs>
  }
  export type CallSignalIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    call?: boolean | CallSessionDefaultArgs<ExtArgs>
  }

  export type $CallSignalPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "CallSignal"
    objects: {
      call: Prisma.$CallSessionPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      callId: string
      senderId: string
      kind: string
      payload: Prisma.JsonValue
      createdAt: Date
    }, ExtArgs["result"]["callSignal"]>
    composites: {}
  }

  type CallSignalGetPayload<S extends boolean | null | undefined | CallSignalDefaultArgs> = $Result.GetResult<Prisma.$CallSignalPayload, S>

  type CallSignalCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CallSignalFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CallSignalCountAggregateInputType | true
    }

  export interface CallSignalDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['CallSignal'], meta: { name: 'CallSignal' } }
    /**
     * Find zero or one CallSignal that matches the filter.
     * @param {CallSignalFindUniqueArgs} args - Arguments to find a CallSignal
     * @example
     * // Get one CallSignal
     * const callSignal = await prisma.callSignal.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CallSignalFindUniqueArgs>(args: SelectSubset<T, CallSignalFindUniqueArgs<ExtArgs>>): Prisma__CallSignalClient<$Result.GetResult<Prisma.$CallSignalPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one CallSignal that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CallSignalFindUniqueOrThrowArgs} args - Arguments to find a CallSignal
     * @example
     * // Get one CallSignal
     * const callSignal = await prisma.callSignal.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CallSignalFindUniqueOrThrowArgs>(args: SelectSubset<T, CallSignalFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CallSignalClient<$Result.GetResult<Prisma.$CallSignalPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CallSignal that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallSignalFindFirstArgs} args - Arguments to find a CallSignal
     * @example
     * // Get one CallSignal
     * const callSignal = await prisma.callSignal.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CallSignalFindFirstArgs>(args?: SelectSubset<T, CallSignalFindFirstArgs<ExtArgs>>): Prisma__CallSignalClient<$Result.GetResult<Prisma.$CallSignalPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CallSignal that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallSignalFindFirstOrThrowArgs} args - Arguments to find a CallSignal
     * @example
     * // Get one CallSignal
     * const callSignal = await prisma.callSignal.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CallSignalFindFirstOrThrowArgs>(args?: SelectSubset<T, CallSignalFindFirstOrThrowArgs<ExtArgs>>): Prisma__CallSignalClient<$Result.GetResult<Prisma.$CallSignalPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more CallSignals that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallSignalFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all CallSignals
     * const callSignals = await prisma.callSignal.findMany()
     * 
     * // Get first 10 CallSignals
     * const callSignals = await prisma.callSignal.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const callSignalWithIdOnly = await prisma.callSignal.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends CallSignalFindManyArgs>(args?: SelectSubset<T, CallSignalFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CallSignalPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a CallSignal.
     * @param {CallSignalCreateArgs} args - Arguments to create a CallSignal.
     * @example
     * // Create one CallSignal
     * const CallSignal = await prisma.callSignal.create({
     *   data: {
     *     // ... data to create a CallSignal
     *   }
     * })
     * 
     */
    create<T extends CallSignalCreateArgs>(args: SelectSubset<T, CallSignalCreateArgs<ExtArgs>>): Prisma__CallSignalClient<$Result.GetResult<Prisma.$CallSignalPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many CallSignals.
     * @param {CallSignalCreateManyArgs} args - Arguments to create many CallSignals.
     * @example
     * // Create many CallSignals
     * const callSignal = await prisma.callSignal.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CallSignalCreateManyArgs>(args?: SelectSubset<T, CallSignalCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many CallSignals and returns the data saved in the database.
     * @param {CallSignalCreateManyAndReturnArgs} args - Arguments to create many CallSignals.
     * @example
     * // Create many CallSignals
     * const callSignal = await prisma.callSignal.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many CallSignals and only return the `id`
     * const callSignalWithIdOnly = await prisma.callSignal.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends CallSignalCreateManyAndReturnArgs>(args?: SelectSubset<T, CallSignalCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CallSignalPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a CallSignal.
     * @param {CallSignalDeleteArgs} args - Arguments to delete one CallSignal.
     * @example
     * // Delete one CallSignal
     * const CallSignal = await prisma.callSignal.delete({
     *   where: {
     *     // ... filter to delete one CallSignal
     *   }
     * })
     * 
     */
    delete<T extends CallSignalDeleteArgs>(args: SelectSubset<T, CallSignalDeleteArgs<ExtArgs>>): Prisma__CallSignalClient<$Result.GetResult<Prisma.$CallSignalPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one CallSignal.
     * @param {CallSignalUpdateArgs} args - Arguments to update one CallSignal.
     * @example
     * // Update one CallSignal
     * const callSignal = await prisma.callSignal.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CallSignalUpdateArgs>(args: SelectSubset<T, CallSignalUpdateArgs<ExtArgs>>): Prisma__CallSignalClient<$Result.GetResult<Prisma.$CallSignalPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more CallSignals.
     * @param {CallSignalDeleteManyArgs} args - Arguments to filter CallSignals to delete.
     * @example
     * // Delete a few CallSignals
     * const { count } = await prisma.callSignal.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CallSignalDeleteManyArgs>(args?: SelectSubset<T, CallSignalDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CallSignals.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallSignalUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many CallSignals
     * const callSignal = await prisma.callSignal.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CallSignalUpdateManyArgs>(args: SelectSubset<T, CallSignalUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CallSignals and returns the data updated in the database.
     * @param {CallSignalUpdateManyAndReturnArgs} args - Arguments to update many CallSignals.
     * @example
     * // Update many CallSignals
     * const callSignal = await prisma.callSignal.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more CallSignals and only return the `id`
     * const callSignalWithIdOnly = await prisma.callSignal.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends CallSignalUpdateManyAndReturnArgs>(args: SelectSubset<T, CallSignalUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CallSignalPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one CallSignal.
     * @param {CallSignalUpsertArgs} args - Arguments to update or create a CallSignal.
     * @example
     * // Update or create a CallSignal
     * const callSignal = await prisma.callSignal.upsert({
     *   create: {
     *     // ... data to create a CallSignal
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the CallSignal we want to update
     *   }
     * })
     */
    upsert<T extends CallSignalUpsertArgs>(args: SelectSubset<T, CallSignalUpsertArgs<ExtArgs>>): Prisma__CallSignalClient<$Result.GetResult<Prisma.$CallSignalPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of CallSignals.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallSignalCountArgs} args - Arguments to filter CallSignals to count.
     * @example
     * // Count the number of CallSignals
     * const count = await prisma.callSignal.count({
     *   where: {
     *     // ... the filter for the CallSignals we want to count
     *   }
     * })
    **/
    count<T extends CallSignalCountArgs>(
      args?: Subset<T, CallSignalCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CallSignalCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a CallSignal.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallSignalAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends CallSignalAggregateArgs>(args: Subset<T, CallSignalAggregateArgs>): Prisma.PrismaPromise<GetCallSignalAggregateType<T>>

    /**
     * Group by CallSignal.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallSignalGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends CallSignalGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CallSignalGroupByArgs['orderBy'] }
        : { orderBy?: CallSignalGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, CallSignalGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCallSignalGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the CallSignal model
   */
  readonly fields: CallSignalFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for CallSignal.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CallSignalClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    call<T extends CallSessionDefaultArgs<ExtArgs> = {}>(args?: Subset<T, CallSessionDefaultArgs<ExtArgs>>): Prisma__CallSessionClient<$Result.GetResult<Prisma.$CallSessionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the CallSignal model
   */
  interface CallSignalFieldRefs {
    readonly id: FieldRef<"CallSignal", 'String'>
    readonly callId: FieldRef<"CallSignal", 'String'>
    readonly senderId: FieldRef<"CallSignal", 'String'>
    readonly kind: FieldRef<"CallSignal", 'String'>
    readonly payload: FieldRef<"CallSignal", 'Json'>
    readonly createdAt: FieldRef<"CallSignal", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * CallSignal findUnique
   */
  export type CallSignalFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSignal
     */
    select?: CallSignalSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSignal
     */
    omit?: CallSignalOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSignalInclude<ExtArgs> | null
    /**
     * Filter, which CallSignal to fetch.
     */
    where: CallSignalWhereUniqueInput
  }

  /**
   * CallSignal findUniqueOrThrow
   */
  export type CallSignalFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSignal
     */
    select?: CallSignalSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSignal
     */
    omit?: CallSignalOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSignalInclude<ExtArgs> | null
    /**
     * Filter, which CallSignal to fetch.
     */
    where: CallSignalWhereUniqueInput
  }

  /**
   * CallSignal findFirst
   */
  export type CallSignalFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSignal
     */
    select?: CallSignalSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSignal
     */
    omit?: CallSignalOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSignalInclude<ExtArgs> | null
    /**
     * Filter, which CallSignal to fetch.
     */
    where?: CallSignalWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallSignals to fetch.
     */
    orderBy?: CallSignalOrderByWithRelationInput | CallSignalOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CallSignals.
     */
    cursor?: CallSignalWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallSignals from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallSignals.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CallSignals.
     */
    distinct?: CallSignalScalarFieldEnum | CallSignalScalarFieldEnum[]
  }

  /**
   * CallSignal findFirstOrThrow
   */
  export type CallSignalFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSignal
     */
    select?: CallSignalSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSignal
     */
    omit?: CallSignalOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSignalInclude<ExtArgs> | null
    /**
     * Filter, which CallSignal to fetch.
     */
    where?: CallSignalWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallSignals to fetch.
     */
    orderBy?: CallSignalOrderByWithRelationInput | CallSignalOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CallSignals.
     */
    cursor?: CallSignalWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallSignals from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallSignals.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CallSignals.
     */
    distinct?: CallSignalScalarFieldEnum | CallSignalScalarFieldEnum[]
  }

  /**
   * CallSignal findMany
   */
  export type CallSignalFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSignal
     */
    select?: CallSignalSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSignal
     */
    omit?: CallSignalOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSignalInclude<ExtArgs> | null
    /**
     * Filter, which CallSignals to fetch.
     */
    where?: CallSignalWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallSignals to fetch.
     */
    orderBy?: CallSignalOrderByWithRelationInput | CallSignalOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing CallSignals.
     */
    cursor?: CallSignalWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallSignals from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallSignals.
     */
    skip?: number
    distinct?: CallSignalScalarFieldEnum | CallSignalScalarFieldEnum[]
  }

  /**
   * CallSignal create
   */
  export type CallSignalCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSignal
     */
    select?: CallSignalSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSignal
     */
    omit?: CallSignalOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSignalInclude<ExtArgs> | null
    /**
     * The data needed to create a CallSignal.
     */
    data: XOR<CallSignalCreateInput, CallSignalUncheckedCreateInput>
  }

  /**
   * CallSignal createMany
   */
  export type CallSignalCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many CallSignals.
     */
    data: CallSignalCreateManyInput | CallSignalCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CallSignal createManyAndReturn
   */
  export type CallSignalCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSignal
     */
    select?: CallSignalSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CallSignal
     */
    omit?: CallSignalOmit<ExtArgs> | null
    /**
     * The data used to create many CallSignals.
     */
    data: CallSignalCreateManyInput | CallSignalCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSignalIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * CallSignal update
   */
  export type CallSignalUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSignal
     */
    select?: CallSignalSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSignal
     */
    omit?: CallSignalOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSignalInclude<ExtArgs> | null
    /**
     * The data needed to update a CallSignal.
     */
    data: XOR<CallSignalUpdateInput, CallSignalUncheckedUpdateInput>
    /**
     * Choose, which CallSignal to update.
     */
    where: CallSignalWhereUniqueInput
  }

  /**
   * CallSignal updateMany
   */
  export type CallSignalUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update CallSignals.
     */
    data: XOR<CallSignalUpdateManyMutationInput, CallSignalUncheckedUpdateManyInput>
    /**
     * Filter which CallSignals to update
     */
    where?: CallSignalWhereInput
    /**
     * Limit how many CallSignals to update.
     */
    limit?: number
  }

  /**
   * CallSignal updateManyAndReturn
   */
  export type CallSignalUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSignal
     */
    select?: CallSignalSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CallSignal
     */
    omit?: CallSignalOmit<ExtArgs> | null
    /**
     * The data used to update CallSignals.
     */
    data: XOR<CallSignalUpdateManyMutationInput, CallSignalUncheckedUpdateManyInput>
    /**
     * Filter which CallSignals to update
     */
    where?: CallSignalWhereInput
    /**
     * Limit how many CallSignals to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSignalIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * CallSignal upsert
   */
  export type CallSignalUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSignal
     */
    select?: CallSignalSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSignal
     */
    omit?: CallSignalOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSignalInclude<ExtArgs> | null
    /**
     * The filter to search for the CallSignal to update in case it exists.
     */
    where: CallSignalWhereUniqueInput
    /**
     * In case the CallSignal found by the `where` argument doesn't exist, create a new CallSignal with this data.
     */
    create: XOR<CallSignalCreateInput, CallSignalUncheckedCreateInput>
    /**
     * In case the CallSignal was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CallSignalUpdateInput, CallSignalUncheckedUpdateInput>
  }

  /**
   * CallSignal delete
   */
  export type CallSignalDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSignal
     */
    select?: CallSignalSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSignal
     */
    omit?: CallSignalOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSignalInclude<ExtArgs> | null
    /**
     * Filter which CallSignal to delete.
     */
    where: CallSignalWhereUniqueInput
  }

  /**
   * CallSignal deleteMany
   */
  export type CallSignalDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CallSignals to delete
     */
    where?: CallSignalWhereInput
    /**
     * Limit how many CallSignals to delete.
     */
    limit?: number
  }

  /**
   * CallSignal without action
   */
  export type CallSignalDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallSignal
     */
    select?: CallSignalSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallSignal
     */
    omit?: CallSignalOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CallSignalInclude<ExtArgs> | null
  }


  /**
   * Model CallOperation
   */

  export type AggregateCallOperation = {
    _count: CallOperationCountAggregateOutputType | null
    _min: CallOperationMinAggregateOutputType | null
    _max: CallOperationMaxAggregateOutputType | null
  }

  export type CallOperationMinAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    callId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type CallOperationMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    callId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type CallOperationCountAggregateOutputType = {
    id: number
    userId: number
    idempotencyKey: number
    callId: number
    action: number
    createdAt: number
    _all: number
  }


  export type CallOperationMinAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    callId?: true
    action?: true
    createdAt?: true
  }

  export type CallOperationMaxAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    callId?: true
    action?: true
    createdAt?: true
  }

  export type CallOperationCountAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    callId?: true
    action?: true
    createdAt?: true
    _all?: true
  }

  export type CallOperationAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CallOperation to aggregate.
     */
    where?: CallOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallOperations to fetch.
     */
    orderBy?: CallOperationOrderByWithRelationInput | CallOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CallOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned CallOperations
    **/
    _count?: true | CallOperationCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CallOperationMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CallOperationMaxAggregateInputType
  }

  export type GetCallOperationAggregateType<T extends CallOperationAggregateArgs> = {
        [P in keyof T & keyof AggregateCallOperation]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCallOperation[P]>
      : GetScalarType<T[P], AggregateCallOperation[P]>
  }




  export type CallOperationGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CallOperationWhereInput
    orderBy?: CallOperationOrderByWithAggregationInput | CallOperationOrderByWithAggregationInput[]
    by: CallOperationScalarFieldEnum[] | CallOperationScalarFieldEnum
    having?: CallOperationScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CallOperationCountAggregateInputType | true
    _min?: CallOperationMinAggregateInputType
    _max?: CallOperationMaxAggregateInputType
  }

  export type CallOperationGroupByOutputType = {
    id: string
    userId: string
    idempotencyKey: string
    callId: string
    action: string
    createdAt: Date
    _count: CallOperationCountAggregateOutputType | null
    _min: CallOperationMinAggregateOutputType | null
    _max: CallOperationMaxAggregateOutputType | null
  }

  type GetCallOperationGroupByPayload<T extends CallOperationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CallOperationGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CallOperationGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CallOperationGroupByOutputType[P]>
            : GetScalarType<T[P], CallOperationGroupByOutputType[P]>
        }
      >
    >


  export type CallOperationSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    callId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["callOperation"]>

  export type CallOperationSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    callId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["callOperation"]>

  export type CallOperationSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    callId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["callOperation"]>

  export type CallOperationSelectScalar = {
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    callId?: boolean
    action?: boolean
    createdAt?: boolean
  }

  export type CallOperationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "idempotencyKey" | "callId" | "action" | "createdAt", ExtArgs["result"]["callOperation"]>

  export type $CallOperationPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "CallOperation"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      idempotencyKey: string
      callId: string
      action: string
      createdAt: Date
    }, ExtArgs["result"]["callOperation"]>
    composites: {}
  }

  type CallOperationGetPayload<S extends boolean | null | undefined | CallOperationDefaultArgs> = $Result.GetResult<Prisma.$CallOperationPayload, S>

  type CallOperationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CallOperationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CallOperationCountAggregateInputType | true
    }

  export interface CallOperationDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['CallOperation'], meta: { name: 'CallOperation' } }
    /**
     * Find zero or one CallOperation that matches the filter.
     * @param {CallOperationFindUniqueArgs} args - Arguments to find a CallOperation
     * @example
     * // Get one CallOperation
     * const callOperation = await prisma.callOperation.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CallOperationFindUniqueArgs>(args: SelectSubset<T, CallOperationFindUniqueArgs<ExtArgs>>): Prisma__CallOperationClient<$Result.GetResult<Prisma.$CallOperationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one CallOperation that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CallOperationFindUniqueOrThrowArgs} args - Arguments to find a CallOperation
     * @example
     * // Get one CallOperation
     * const callOperation = await prisma.callOperation.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CallOperationFindUniqueOrThrowArgs>(args: SelectSubset<T, CallOperationFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CallOperationClient<$Result.GetResult<Prisma.$CallOperationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CallOperation that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallOperationFindFirstArgs} args - Arguments to find a CallOperation
     * @example
     * // Get one CallOperation
     * const callOperation = await prisma.callOperation.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CallOperationFindFirstArgs>(args?: SelectSubset<T, CallOperationFindFirstArgs<ExtArgs>>): Prisma__CallOperationClient<$Result.GetResult<Prisma.$CallOperationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CallOperation that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallOperationFindFirstOrThrowArgs} args - Arguments to find a CallOperation
     * @example
     * // Get one CallOperation
     * const callOperation = await prisma.callOperation.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CallOperationFindFirstOrThrowArgs>(args?: SelectSubset<T, CallOperationFindFirstOrThrowArgs<ExtArgs>>): Prisma__CallOperationClient<$Result.GetResult<Prisma.$CallOperationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more CallOperations that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallOperationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all CallOperations
     * const callOperations = await prisma.callOperation.findMany()
     * 
     * // Get first 10 CallOperations
     * const callOperations = await prisma.callOperation.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const callOperationWithIdOnly = await prisma.callOperation.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends CallOperationFindManyArgs>(args?: SelectSubset<T, CallOperationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CallOperationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a CallOperation.
     * @param {CallOperationCreateArgs} args - Arguments to create a CallOperation.
     * @example
     * // Create one CallOperation
     * const CallOperation = await prisma.callOperation.create({
     *   data: {
     *     // ... data to create a CallOperation
     *   }
     * })
     * 
     */
    create<T extends CallOperationCreateArgs>(args: SelectSubset<T, CallOperationCreateArgs<ExtArgs>>): Prisma__CallOperationClient<$Result.GetResult<Prisma.$CallOperationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many CallOperations.
     * @param {CallOperationCreateManyArgs} args - Arguments to create many CallOperations.
     * @example
     * // Create many CallOperations
     * const callOperation = await prisma.callOperation.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CallOperationCreateManyArgs>(args?: SelectSubset<T, CallOperationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many CallOperations and returns the data saved in the database.
     * @param {CallOperationCreateManyAndReturnArgs} args - Arguments to create many CallOperations.
     * @example
     * // Create many CallOperations
     * const callOperation = await prisma.callOperation.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many CallOperations and only return the `id`
     * const callOperationWithIdOnly = await prisma.callOperation.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends CallOperationCreateManyAndReturnArgs>(args?: SelectSubset<T, CallOperationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CallOperationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a CallOperation.
     * @param {CallOperationDeleteArgs} args - Arguments to delete one CallOperation.
     * @example
     * // Delete one CallOperation
     * const CallOperation = await prisma.callOperation.delete({
     *   where: {
     *     // ... filter to delete one CallOperation
     *   }
     * })
     * 
     */
    delete<T extends CallOperationDeleteArgs>(args: SelectSubset<T, CallOperationDeleteArgs<ExtArgs>>): Prisma__CallOperationClient<$Result.GetResult<Prisma.$CallOperationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one CallOperation.
     * @param {CallOperationUpdateArgs} args - Arguments to update one CallOperation.
     * @example
     * // Update one CallOperation
     * const callOperation = await prisma.callOperation.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CallOperationUpdateArgs>(args: SelectSubset<T, CallOperationUpdateArgs<ExtArgs>>): Prisma__CallOperationClient<$Result.GetResult<Prisma.$CallOperationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more CallOperations.
     * @param {CallOperationDeleteManyArgs} args - Arguments to filter CallOperations to delete.
     * @example
     * // Delete a few CallOperations
     * const { count } = await prisma.callOperation.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CallOperationDeleteManyArgs>(args?: SelectSubset<T, CallOperationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CallOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallOperationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many CallOperations
     * const callOperation = await prisma.callOperation.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CallOperationUpdateManyArgs>(args: SelectSubset<T, CallOperationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CallOperations and returns the data updated in the database.
     * @param {CallOperationUpdateManyAndReturnArgs} args - Arguments to update many CallOperations.
     * @example
     * // Update many CallOperations
     * const callOperation = await prisma.callOperation.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more CallOperations and only return the `id`
     * const callOperationWithIdOnly = await prisma.callOperation.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends CallOperationUpdateManyAndReturnArgs>(args: SelectSubset<T, CallOperationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CallOperationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one CallOperation.
     * @param {CallOperationUpsertArgs} args - Arguments to update or create a CallOperation.
     * @example
     * // Update or create a CallOperation
     * const callOperation = await prisma.callOperation.upsert({
     *   create: {
     *     // ... data to create a CallOperation
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the CallOperation we want to update
     *   }
     * })
     */
    upsert<T extends CallOperationUpsertArgs>(args: SelectSubset<T, CallOperationUpsertArgs<ExtArgs>>): Prisma__CallOperationClient<$Result.GetResult<Prisma.$CallOperationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of CallOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallOperationCountArgs} args - Arguments to filter CallOperations to count.
     * @example
     * // Count the number of CallOperations
     * const count = await prisma.callOperation.count({
     *   where: {
     *     // ... the filter for the CallOperations we want to count
     *   }
     * })
    **/
    count<T extends CallOperationCountArgs>(
      args?: Subset<T, CallOperationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CallOperationCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a CallOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallOperationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends CallOperationAggregateArgs>(args: Subset<T, CallOperationAggregateArgs>): Prisma.PrismaPromise<GetCallOperationAggregateType<T>>

    /**
     * Group by CallOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CallOperationGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends CallOperationGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CallOperationGroupByArgs['orderBy'] }
        : { orderBy?: CallOperationGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, CallOperationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCallOperationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the CallOperation model
   */
  readonly fields: CallOperationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for CallOperation.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CallOperationClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the CallOperation model
   */
  interface CallOperationFieldRefs {
    readonly id: FieldRef<"CallOperation", 'String'>
    readonly userId: FieldRef<"CallOperation", 'String'>
    readonly idempotencyKey: FieldRef<"CallOperation", 'String'>
    readonly callId: FieldRef<"CallOperation", 'String'>
    readonly action: FieldRef<"CallOperation", 'String'>
    readonly createdAt: FieldRef<"CallOperation", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * CallOperation findUnique
   */
  export type CallOperationFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallOperation
     */
    select?: CallOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallOperation
     */
    omit?: CallOperationOmit<ExtArgs> | null
    /**
     * Filter, which CallOperation to fetch.
     */
    where: CallOperationWhereUniqueInput
  }

  /**
   * CallOperation findUniqueOrThrow
   */
  export type CallOperationFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallOperation
     */
    select?: CallOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallOperation
     */
    omit?: CallOperationOmit<ExtArgs> | null
    /**
     * Filter, which CallOperation to fetch.
     */
    where: CallOperationWhereUniqueInput
  }

  /**
   * CallOperation findFirst
   */
  export type CallOperationFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallOperation
     */
    select?: CallOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallOperation
     */
    omit?: CallOperationOmit<ExtArgs> | null
    /**
     * Filter, which CallOperation to fetch.
     */
    where?: CallOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallOperations to fetch.
     */
    orderBy?: CallOperationOrderByWithRelationInput | CallOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CallOperations.
     */
    cursor?: CallOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CallOperations.
     */
    distinct?: CallOperationScalarFieldEnum | CallOperationScalarFieldEnum[]
  }

  /**
   * CallOperation findFirstOrThrow
   */
  export type CallOperationFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallOperation
     */
    select?: CallOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallOperation
     */
    omit?: CallOperationOmit<ExtArgs> | null
    /**
     * Filter, which CallOperation to fetch.
     */
    where?: CallOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallOperations to fetch.
     */
    orderBy?: CallOperationOrderByWithRelationInput | CallOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CallOperations.
     */
    cursor?: CallOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CallOperations.
     */
    distinct?: CallOperationScalarFieldEnum | CallOperationScalarFieldEnum[]
  }

  /**
   * CallOperation findMany
   */
  export type CallOperationFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallOperation
     */
    select?: CallOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallOperation
     */
    omit?: CallOperationOmit<ExtArgs> | null
    /**
     * Filter, which CallOperations to fetch.
     */
    where?: CallOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CallOperations to fetch.
     */
    orderBy?: CallOperationOrderByWithRelationInput | CallOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing CallOperations.
     */
    cursor?: CallOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CallOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CallOperations.
     */
    skip?: number
    distinct?: CallOperationScalarFieldEnum | CallOperationScalarFieldEnum[]
  }

  /**
   * CallOperation create
   */
  export type CallOperationCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallOperation
     */
    select?: CallOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallOperation
     */
    omit?: CallOperationOmit<ExtArgs> | null
    /**
     * The data needed to create a CallOperation.
     */
    data: XOR<CallOperationCreateInput, CallOperationUncheckedCreateInput>
  }

  /**
   * CallOperation createMany
   */
  export type CallOperationCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many CallOperations.
     */
    data: CallOperationCreateManyInput | CallOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CallOperation createManyAndReturn
   */
  export type CallOperationCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallOperation
     */
    select?: CallOperationSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CallOperation
     */
    omit?: CallOperationOmit<ExtArgs> | null
    /**
     * The data used to create many CallOperations.
     */
    data: CallOperationCreateManyInput | CallOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CallOperation update
   */
  export type CallOperationUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallOperation
     */
    select?: CallOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallOperation
     */
    omit?: CallOperationOmit<ExtArgs> | null
    /**
     * The data needed to update a CallOperation.
     */
    data: XOR<CallOperationUpdateInput, CallOperationUncheckedUpdateInput>
    /**
     * Choose, which CallOperation to update.
     */
    where: CallOperationWhereUniqueInput
  }

  /**
   * CallOperation updateMany
   */
  export type CallOperationUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update CallOperations.
     */
    data: XOR<CallOperationUpdateManyMutationInput, CallOperationUncheckedUpdateManyInput>
    /**
     * Filter which CallOperations to update
     */
    where?: CallOperationWhereInput
    /**
     * Limit how many CallOperations to update.
     */
    limit?: number
  }

  /**
   * CallOperation updateManyAndReturn
   */
  export type CallOperationUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallOperation
     */
    select?: CallOperationSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CallOperation
     */
    omit?: CallOperationOmit<ExtArgs> | null
    /**
     * The data used to update CallOperations.
     */
    data: XOR<CallOperationUpdateManyMutationInput, CallOperationUncheckedUpdateManyInput>
    /**
     * Filter which CallOperations to update
     */
    where?: CallOperationWhereInput
    /**
     * Limit how many CallOperations to update.
     */
    limit?: number
  }

  /**
   * CallOperation upsert
   */
  export type CallOperationUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallOperation
     */
    select?: CallOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallOperation
     */
    omit?: CallOperationOmit<ExtArgs> | null
    /**
     * The filter to search for the CallOperation to update in case it exists.
     */
    where: CallOperationWhereUniqueInput
    /**
     * In case the CallOperation found by the `where` argument doesn't exist, create a new CallOperation with this data.
     */
    create: XOR<CallOperationCreateInput, CallOperationUncheckedCreateInput>
    /**
     * In case the CallOperation was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CallOperationUpdateInput, CallOperationUncheckedUpdateInput>
  }

  /**
   * CallOperation delete
   */
  export type CallOperationDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallOperation
     */
    select?: CallOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallOperation
     */
    omit?: CallOperationOmit<ExtArgs> | null
    /**
     * Filter which CallOperation to delete.
     */
    where: CallOperationWhereUniqueInput
  }

  /**
   * CallOperation deleteMany
   */
  export type CallOperationDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CallOperations to delete
     */
    where?: CallOperationWhereInput
    /**
     * Limit how many CallOperations to delete.
     */
    limit?: number
  }

  /**
   * CallOperation without action
   */
  export type CallOperationDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CallOperation
     */
    select?: CallOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CallOperation
     */
    omit?: CallOperationOmit<ExtArgs> | null
  }


  /**
   * Model OutboxEvent
   */

  export type AggregateOutboxEvent = {
    _count: OutboxEventCountAggregateOutputType | null
    _min: OutboxEventMinAggregateOutputType | null
    _max: OutboxEventMaxAggregateOutputType | null
  }

  export type OutboxEventMinAggregateOutputType = {
    id: string | null
    topic: string | null
    aggregateId: string | null
    createdAt: Date | null
    publishedAt: Date | null
  }

  export type OutboxEventMaxAggregateOutputType = {
    id: string | null
    topic: string | null
    aggregateId: string | null
    createdAt: Date | null
    publishedAt: Date | null
  }

  export type OutboxEventCountAggregateOutputType = {
    id: number
    topic: number
    aggregateId: number
    payload: number
    createdAt: number
    publishedAt: number
    _all: number
  }


  export type OutboxEventMinAggregateInputType = {
    id?: true
    topic?: true
    aggregateId?: true
    createdAt?: true
    publishedAt?: true
  }

  export type OutboxEventMaxAggregateInputType = {
    id?: true
    topic?: true
    aggregateId?: true
    createdAt?: true
    publishedAt?: true
  }

  export type OutboxEventCountAggregateInputType = {
    id?: true
    topic?: true
    aggregateId?: true
    payload?: true
    createdAt?: true
    publishedAt?: true
    _all?: true
  }

  export type OutboxEventAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which OutboxEvent to aggregate.
     */
    where?: OutboxEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OutboxEvents to fetch.
     */
    orderBy?: OutboxEventOrderByWithRelationInput | OutboxEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: OutboxEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OutboxEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OutboxEvents.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned OutboxEvents
    **/
    _count?: true | OutboxEventCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: OutboxEventMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: OutboxEventMaxAggregateInputType
  }

  export type GetOutboxEventAggregateType<T extends OutboxEventAggregateArgs> = {
        [P in keyof T & keyof AggregateOutboxEvent]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateOutboxEvent[P]>
      : GetScalarType<T[P], AggregateOutboxEvent[P]>
  }




  export type OutboxEventGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: OutboxEventWhereInput
    orderBy?: OutboxEventOrderByWithAggregationInput | OutboxEventOrderByWithAggregationInput[]
    by: OutboxEventScalarFieldEnum[] | OutboxEventScalarFieldEnum
    having?: OutboxEventScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: OutboxEventCountAggregateInputType | true
    _min?: OutboxEventMinAggregateInputType
    _max?: OutboxEventMaxAggregateInputType
  }

  export type OutboxEventGroupByOutputType = {
    id: string
    topic: string
    aggregateId: string
    payload: JsonValue
    createdAt: Date
    publishedAt: Date | null
    _count: OutboxEventCountAggregateOutputType | null
    _min: OutboxEventMinAggregateOutputType | null
    _max: OutboxEventMaxAggregateOutputType | null
  }

  type GetOutboxEventGroupByPayload<T extends OutboxEventGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<OutboxEventGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof OutboxEventGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], OutboxEventGroupByOutputType[P]>
            : GetScalarType<T[P], OutboxEventGroupByOutputType[P]>
        }
      >
    >


  export type OutboxEventSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    topic?: boolean
    aggregateId?: boolean
    payload?: boolean
    createdAt?: boolean
    publishedAt?: boolean
  }, ExtArgs["result"]["outboxEvent"]>

  export type OutboxEventSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    topic?: boolean
    aggregateId?: boolean
    payload?: boolean
    createdAt?: boolean
    publishedAt?: boolean
  }, ExtArgs["result"]["outboxEvent"]>

  export type OutboxEventSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    topic?: boolean
    aggregateId?: boolean
    payload?: boolean
    createdAt?: boolean
    publishedAt?: boolean
  }, ExtArgs["result"]["outboxEvent"]>

  export type OutboxEventSelectScalar = {
    id?: boolean
    topic?: boolean
    aggregateId?: boolean
    payload?: boolean
    createdAt?: boolean
    publishedAt?: boolean
  }

  export type OutboxEventOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "topic" | "aggregateId" | "payload" | "createdAt" | "publishedAt", ExtArgs["result"]["outboxEvent"]>

  export type $OutboxEventPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "OutboxEvent"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      topic: string
      aggregateId: string
      payload: Prisma.JsonValue
      createdAt: Date
      publishedAt: Date | null
    }, ExtArgs["result"]["outboxEvent"]>
    composites: {}
  }

  type OutboxEventGetPayload<S extends boolean | null | undefined | OutboxEventDefaultArgs> = $Result.GetResult<Prisma.$OutboxEventPayload, S>

  type OutboxEventCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<OutboxEventFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: OutboxEventCountAggregateInputType | true
    }

  export interface OutboxEventDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['OutboxEvent'], meta: { name: 'OutboxEvent' } }
    /**
     * Find zero or one OutboxEvent that matches the filter.
     * @param {OutboxEventFindUniqueArgs} args - Arguments to find a OutboxEvent
     * @example
     * // Get one OutboxEvent
     * const outboxEvent = await prisma.outboxEvent.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends OutboxEventFindUniqueArgs>(args: SelectSubset<T, OutboxEventFindUniqueArgs<ExtArgs>>): Prisma__OutboxEventClient<$Result.GetResult<Prisma.$OutboxEventPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one OutboxEvent that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {OutboxEventFindUniqueOrThrowArgs} args - Arguments to find a OutboxEvent
     * @example
     * // Get one OutboxEvent
     * const outboxEvent = await prisma.outboxEvent.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends OutboxEventFindUniqueOrThrowArgs>(args: SelectSubset<T, OutboxEventFindUniqueOrThrowArgs<ExtArgs>>): Prisma__OutboxEventClient<$Result.GetResult<Prisma.$OutboxEventPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first OutboxEvent that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OutboxEventFindFirstArgs} args - Arguments to find a OutboxEvent
     * @example
     * // Get one OutboxEvent
     * const outboxEvent = await prisma.outboxEvent.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends OutboxEventFindFirstArgs>(args?: SelectSubset<T, OutboxEventFindFirstArgs<ExtArgs>>): Prisma__OutboxEventClient<$Result.GetResult<Prisma.$OutboxEventPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first OutboxEvent that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OutboxEventFindFirstOrThrowArgs} args - Arguments to find a OutboxEvent
     * @example
     * // Get one OutboxEvent
     * const outboxEvent = await prisma.outboxEvent.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends OutboxEventFindFirstOrThrowArgs>(args?: SelectSubset<T, OutboxEventFindFirstOrThrowArgs<ExtArgs>>): Prisma__OutboxEventClient<$Result.GetResult<Prisma.$OutboxEventPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more OutboxEvents that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OutboxEventFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all OutboxEvents
     * const outboxEvents = await prisma.outboxEvent.findMany()
     * 
     * // Get first 10 OutboxEvents
     * const outboxEvents = await prisma.outboxEvent.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const outboxEventWithIdOnly = await prisma.outboxEvent.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends OutboxEventFindManyArgs>(args?: SelectSubset<T, OutboxEventFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OutboxEventPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a OutboxEvent.
     * @param {OutboxEventCreateArgs} args - Arguments to create a OutboxEvent.
     * @example
     * // Create one OutboxEvent
     * const OutboxEvent = await prisma.outboxEvent.create({
     *   data: {
     *     // ... data to create a OutboxEvent
     *   }
     * })
     * 
     */
    create<T extends OutboxEventCreateArgs>(args: SelectSubset<T, OutboxEventCreateArgs<ExtArgs>>): Prisma__OutboxEventClient<$Result.GetResult<Prisma.$OutboxEventPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many OutboxEvents.
     * @param {OutboxEventCreateManyArgs} args - Arguments to create many OutboxEvents.
     * @example
     * // Create many OutboxEvents
     * const outboxEvent = await prisma.outboxEvent.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends OutboxEventCreateManyArgs>(args?: SelectSubset<T, OutboxEventCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many OutboxEvents and returns the data saved in the database.
     * @param {OutboxEventCreateManyAndReturnArgs} args - Arguments to create many OutboxEvents.
     * @example
     * // Create many OutboxEvents
     * const outboxEvent = await prisma.outboxEvent.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many OutboxEvents and only return the `id`
     * const outboxEventWithIdOnly = await prisma.outboxEvent.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends OutboxEventCreateManyAndReturnArgs>(args?: SelectSubset<T, OutboxEventCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OutboxEventPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a OutboxEvent.
     * @param {OutboxEventDeleteArgs} args - Arguments to delete one OutboxEvent.
     * @example
     * // Delete one OutboxEvent
     * const OutboxEvent = await prisma.outboxEvent.delete({
     *   where: {
     *     // ... filter to delete one OutboxEvent
     *   }
     * })
     * 
     */
    delete<T extends OutboxEventDeleteArgs>(args: SelectSubset<T, OutboxEventDeleteArgs<ExtArgs>>): Prisma__OutboxEventClient<$Result.GetResult<Prisma.$OutboxEventPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one OutboxEvent.
     * @param {OutboxEventUpdateArgs} args - Arguments to update one OutboxEvent.
     * @example
     * // Update one OutboxEvent
     * const outboxEvent = await prisma.outboxEvent.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends OutboxEventUpdateArgs>(args: SelectSubset<T, OutboxEventUpdateArgs<ExtArgs>>): Prisma__OutboxEventClient<$Result.GetResult<Prisma.$OutboxEventPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more OutboxEvents.
     * @param {OutboxEventDeleteManyArgs} args - Arguments to filter OutboxEvents to delete.
     * @example
     * // Delete a few OutboxEvents
     * const { count } = await prisma.outboxEvent.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends OutboxEventDeleteManyArgs>(args?: SelectSubset<T, OutboxEventDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more OutboxEvents.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OutboxEventUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many OutboxEvents
     * const outboxEvent = await prisma.outboxEvent.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends OutboxEventUpdateManyArgs>(args: SelectSubset<T, OutboxEventUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more OutboxEvents and returns the data updated in the database.
     * @param {OutboxEventUpdateManyAndReturnArgs} args - Arguments to update many OutboxEvents.
     * @example
     * // Update many OutboxEvents
     * const outboxEvent = await prisma.outboxEvent.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more OutboxEvents and only return the `id`
     * const outboxEventWithIdOnly = await prisma.outboxEvent.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends OutboxEventUpdateManyAndReturnArgs>(args: SelectSubset<T, OutboxEventUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OutboxEventPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one OutboxEvent.
     * @param {OutboxEventUpsertArgs} args - Arguments to update or create a OutboxEvent.
     * @example
     * // Update or create a OutboxEvent
     * const outboxEvent = await prisma.outboxEvent.upsert({
     *   create: {
     *     // ... data to create a OutboxEvent
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the OutboxEvent we want to update
     *   }
     * })
     */
    upsert<T extends OutboxEventUpsertArgs>(args: SelectSubset<T, OutboxEventUpsertArgs<ExtArgs>>): Prisma__OutboxEventClient<$Result.GetResult<Prisma.$OutboxEventPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of OutboxEvents.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OutboxEventCountArgs} args - Arguments to filter OutboxEvents to count.
     * @example
     * // Count the number of OutboxEvents
     * const count = await prisma.outboxEvent.count({
     *   where: {
     *     // ... the filter for the OutboxEvents we want to count
     *   }
     * })
    **/
    count<T extends OutboxEventCountArgs>(
      args?: Subset<T, OutboxEventCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], OutboxEventCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a OutboxEvent.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OutboxEventAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends OutboxEventAggregateArgs>(args: Subset<T, OutboxEventAggregateArgs>): Prisma.PrismaPromise<GetOutboxEventAggregateType<T>>

    /**
     * Group by OutboxEvent.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OutboxEventGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends OutboxEventGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: OutboxEventGroupByArgs['orderBy'] }
        : { orderBy?: OutboxEventGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, OutboxEventGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetOutboxEventGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the OutboxEvent model
   */
  readonly fields: OutboxEventFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for OutboxEvent.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__OutboxEventClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the OutboxEvent model
   */
  interface OutboxEventFieldRefs {
    readonly id: FieldRef<"OutboxEvent", 'String'>
    readonly topic: FieldRef<"OutboxEvent", 'String'>
    readonly aggregateId: FieldRef<"OutboxEvent", 'String'>
    readonly payload: FieldRef<"OutboxEvent", 'Json'>
    readonly createdAt: FieldRef<"OutboxEvent", 'DateTime'>
    readonly publishedAt: FieldRef<"OutboxEvent", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * OutboxEvent findUnique
   */
  export type OutboxEventFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OutboxEvent
     */
    select?: OutboxEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OutboxEvent
     */
    omit?: OutboxEventOmit<ExtArgs> | null
    /**
     * Filter, which OutboxEvent to fetch.
     */
    where: OutboxEventWhereUniqueInput
  }

  /**
   * OutboxEvent findUniqueOrThrow
   */
  export type OutboxEventFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OutboxEvent
     */
    select?: OutboxEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OutboxEvent
     */
    omit?: OutboxEventOmit<ExtArgs> | null
    /**
     * Filter, which OutboxEvent to fetch.
     */
    where: OutboxEventWhereUniqueInput
  }

  /**
   * OutboxEvent findFirst
   */
  export type OutboxEventFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OutboxEvent
     */
    select?: OutboxEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OutboxEvent
     */
    omit?: OutboxEventOmit<ExtArgs> | null
    /**
     * Filter, which OutboxEvent to fetch.
     */
    where?: OutboxEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OutboxEvents to fetch.
     */
    orderBy?: OutboxEventOrderByWithRelationInput | OutboxEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for OutboxEvents.
     */
    cursor?: OutboxEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OutboxEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OutboxEvents.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of OutboxEvents.
     */
    distinct?: OutboxEventScalarFieldEnum | OutboxEventScalarFieldEnum[]
  }

  /**
   * OutboxEvent findFirstOrThrow
   */
  export type OutboxEventFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OutboxEvent
     */
    select?: OutboxEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OutboxEvent
     */
    omit?: OutboxEventOmit<ExtArgs> | null
    /**
     * Filter, which OutboxEvent to fetch.
     */
    where?: OutboxEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OutboxEvents to fetch.
     */
    orderBy?: OutboxEventOrderByWithRelationInput | OutboxEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for OutboxEvents.
     */
    cursor?: OutboxEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OutboxEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OutboxEvents.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of OutboxEvents.
     */
    distinct?: OutboxEventScalarFieldEnum | OutboxEventScalarFieldEnum[]
  }

  /**
   * OutboxEvent findMany
   */
  export type OutboxEventFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OutboxEvent
     */
    select?: OutboxEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OutboxEvent
     */
    omit?: OutboxEventOmit<ExtArgs> | null
    /**
     * Filter, which OutboxEvents to fetch.
     */
    where?: OutboxEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OutboxEvents to fetch.
     */
    orderBy?: OutboxEventOrderByWithRelationInput | OutboxEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing OutboxEvents.
     */
    cursor?: OutboxEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OutboxEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OutboxEvents.
     */
    skip?: number
    distinct?: OutboxEventScalarFieldEnum | OutboxEventScalarFieldEnum[]
  }

  /**
   * OutboxEvent create
   */
  export type OutboxEventCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OutboxEvent
     */
    select?: OutboxEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OutboxEvent
     */
    omit?: OutboxEventOmit<ExtArgs> | null
    /**
     * The data needed to create a OutboxEvent.
     */
    data: XOR<OutboxEventCreateInput, OutboxEventUncheckedCreateInput>
  }

  /**
   * OutboxEvent createMany
   */
  export type OutboxEventCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many OutboxEvents.
     */
    data: OutboxEventCreateManyInput | OutboxEventCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * OutboxEvent createManyAndReturn
   */
  export type OutboxEventCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OutboxEvent
     */
    select?: OutboxEventSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the OutboxEvent
     */
    omit?: OutboxEventOmit<ExtArgs> | null
    /**
     * The data used to create many OutboxEvents.
     */
    data: OutboxEventCreateManyInput | OutboxEventCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * OutboxEvent update
   */
  export type OutboxEventUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OutboxEvent
     */
    select?: OutboxEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OutboxEvent
     */
    omit?: OutboxEventOmit<ExtArgs> | null
    /**
     * The data needed to update a OutboxEvent.
     */
    data: XOR<OutboxEventUpdateInput, OutboxEventUncheckedUpdateInput>
    /**
     * Choose, which OutboxEvent to update.
     */
    where: OutboxEventWhereUniqueInput
  }

  /**
   * OutboxEvent updateMany
   */
  export type OutboxEventUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update OutboxEvents.
     */
    data: XOR<OutboxEventUpdateManyMutationInput, OutboxEventUncheckedUpdateManyInput>
    /**
     * Filter which OutboxEvents to update
     */
    where?: OutboxEventWhereInput
    /**
     * Limit how many OutboxEvents to update.
     */
    limit?: number
  }

  /**
   * OutboxEvent updateManyAndReturn
   */
  export type OutboxEventUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OutboxEvent
     */
    select?: OutboxEventSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the OutboxEvent
     */
    omit?: OutboxEventOmit<ExtArgs> | null
    /**
     * The data used to update OutboxEvents.
     */
    data: XOR<OutboxEventUpdateManyMutationInput, OutboxEventUncheckedUpdateManyInput>
    /**
     * Filter which OutboxEvents to update
     */
    where?: OutboxEventWhereInput
    /**
     * Limit how many OutboxEvents to update.
     */
    limit?: number
  }

  /**
   * OutboxEvent upsert
   */
  export type OutboxEventUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OutboxEvent
     */
    select?: OutboxEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OutboxEvent
     */
    omit?: OutboxEventOmit<ExtArgs> | null
    /**
     * The filter to search for the OutboxEvent to update in case it exists.
     */
    where: OutboxEventWhereUniqueInput
    /**
     * In case the OutboxEvent found by the `where` argument doesn't exist, create a new OutboxEvent with this data.
     */
    create: XOR<OutboxEventCreateInput, OutboxEventUncheckedCreateInput>
    /**
     * In case the OutboxEvent was found with the provided `where` argument, update it with this data.
     */
    update: XOR<OutboxEventUpdateInput, OutboxEventUncheckedUpdateInput>
  }

  /**
   * OutboxEvent delete
   */
  export type OutboxEventDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OutboxEvent
     */
    select?: OutboxEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OutboxEvent
     */
    omit?: OutboxEventOmit<ExtArgs> | null
    /**
     * Filter which OutboxEvent to delete.
     */
    where: OutboxEventWhereUniqueInput
  }

  /**
   * OutboxEvent deleteMany
   */
  export type OutboxEventDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which OutboxEvents to delete
     */
    where?: OutboxEventWhereInput
    /**
     * Limit how many OutboxEvents to delete.
     */
    limit?: number
  }

  /**
   * OutboxEvent without action
   */
  export type OutboxEventDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OutboxEvent
     */
    select?: OutboxEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OutboxEvent
     */
    omit?: OutboxEventOmit<ExtArgs> | null
  }


  /**
   * Enums
   */

  export const TransactionIsolationLevel: {
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
  };

  export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel]


  export const CallSessionScalarFieldEnum: {
    id: 'id',
    initiatorId: 'initiatorId',
    conversationId: 'conversationId',
    mode: 'mode',
    status: 'status',
    livekitRoomName: 'livekitRoomName',
    startedAt: 'startedAt',
    answeredAt: 'answeredAt',
    endedAt: 'endedAt',
    endReason: 'endReason',
    lastHeartbeatAt: 'lastHeartbeatAt',
    createdAt: 'createdAt'
  };

  export type CallSessionScalarFieldEnum = (typeof CallSessionScalarFieldEnum)[keyof typeof CallSessionScalarFieldEnum]


  export const CallParticipantScalarFieldEnum: {
    callId: 'callId',
    userId: 'userId',
    state: 'state',
    joinedAt: 'joinedAt',
    leftAt: 'leftAt'
  };

  export type CallParticipantScalarFieldEnum = (typeof CallParticipantScalarFieldEnum)[keyof typeof CallParticipantScalarFieldEnum]


  export const CallSignalScalarFieldEnum: {
    id: 'id',
    callId: 'callId',
    senderId: 'senderId',
    kind: 'kind',
    payload: 'payload',
    createdAt: 'createdAt'
  };

  export type CallSignalScalarFieldEnum = (typeof CallSignalScalarFieldEnum)[keyof typeof CallSignalScalarFieldEnum]


  export const CallOperationScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    idempotencyKey: 'idempotencyKey',
    callId: 'callId',
    action: 'action',
    createdAt: 'createdAt'
  };

  export type CallOperationScalarFieldEnum = (typeof CallOperationScalarFieldEnum)[keyof typeof CallOperationScalarFieldEnum]


  export const OutboxEventScalarFieldEnum: {
    id: 'id',
    topic: 'topic',
    aggregateId: 'aggregateId',
    payload: 'payload',
    createdAt: 'createdAt',
    publishedAt: 'publishedAt'
  };

  export type OutboxEventScalarFieldEnum = (typeof OutboxEventScalarFieldEnum)[keyof typeof OutboxEventScalarFieldEnum]


  export const SortOrder: {
    asc: 'asc',
    desc: 'desc'
  };

  export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder]


  export const JsonNullValueInput: {
    JsonNull: typeof JsonNull
  };

  export type JsonNullValueInput = (typeof JsonNullValueInput)[keyof typeof JsonNullValueInput]


  export const QueryMode: {
    default: 'default',
    insensitive: 'insensitive'
  };

  export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode]


  export const NullsOrder: {
    first: 'first',
    last: 'last'
  };

  export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder]


  export const JsonNullValueFilter: {
    DbNull: typeof DbNull,
    JsonNull: typeof JsonNull,
    AnyNull: typeof AnyNull
  };

  export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter]


  /**
   * Field references
   */


  /**
   * Reference to a field of type 'String'
   */
  export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String'>
    


  /**
   * Reference to a field of type 'String[]'
   */
  export type ListStringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String[]'>
    


  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'DateTime[]'
   */
  export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>
    


  /**
   * Reference to a field of type 'Json'
   */
  export type JsonFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Json'>
    


  /**
   * Reference to a field of type 'QueryMode'
   */
  export type EnumQueryModeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'QueryMode'>
    


  /**
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'Int[]'
   */
  export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>
    
  /**
   * Deep Input Types
   */


  export type CallSessionWhereInput = {
    AND?: CallSessionWhereInput | CallSessionWhereInput[]
    OR?: CallSessionWhereInput[]
    NOT?: CallSessionWhereInput | CallSessionWhereInput[]
    id?: UuidFilter<"CallSession"> | string
    initiatorId?: UuidFilter<"CallSession"> | string
    conversationId?: UuidNullableFilter<"CallSession"> | string | null
    mode?: StringFilter<"CallSession"> | string
    status?: StringFilter<"CallSession"> | string
    livekitRoomName?: StringNullableFilter<"CallSession"> | string | null
    startedAt?: DateTimeNullableFilter<"CallSession"> | Date | string | null
    answeredAt?: DateTimeNullableFilter<"CallSession"> | Date | string | null
    endedAt?: DateTimeNullableFilter<"CallSession"> | Date | string | null
    endReason?: StringNullableFilter<"CallSession"> | string | null
    lastHeartbeatAt?: DateTimeNullableFilter<"CallSession"> | Date | string | null
    createdAt?: DateTimeFilter<"CallSession"> | Date | string
    participants?: CallParticipantListRelationFilter
    signals?: CallSignalListRelationFilter
  }

  export type CallSessionOrderByWithRelationInput = {
    id?: SortOrder
    initiatorId?: SortOrder
    conversationId?: SortOrderInput | SortOrder
    mode?: SortOrder
    status?: SortOrder
    livekitRoomName?: SortOrderInput | SortOrder
    startedAt?: SortOrderInput | SortOrder
    answeredAt?: SortOrderInput | SortOrder
    endedAt?: SortOrderInput | SortOrder
    endReason?: SortOrderInput | SortOrder
    lastHeartbeatAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    participants?: CallParticipantOrderByRelationAggregateInput
    signals?: CallSignalOrderByRelationAggregateInput
  }

  export type CallSessionWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: CallSessionWhereInput | CallSessionWhereInput[]
    OR?: CallSessionWhereInput[]
    NOT?: CallSessionWhereInput | CallSessionWhereInput[]
    initiatorId?: UuidFilter<"CallSession"> | string
    conversationId?: UuidNullableFilter<"CallSession"> | string | null
    mode?: StringFilter<"CallSession"> | string
    status?: StringFilter<"CallSession"> | string
    livekitRoomName?: StringNullableFilter<"CallSession"> | string | null
    startedAt?: DateTimeNullableFilter<"CallSession"> | Date | string | null
    answeredAt?: DateTimeNullableFilter<"CallSession"> | Date | string | null
    endedAt?: DateTimeNullableFilter<"CallSession"> | Date | string | null
    endReason?: StringNullableFilter<"CallSession"> | string | null
    lastHeartbeatAt?: DateTimeNullableFilter<"CallSession"> | Date | string | null
    createdAt?: DateTimeFilter<"CallSession"> | Date | string
    participants?: CallParticipantListRelationFilter
    signals?: CallSignalListRelationFilter
  }, "id">

  export type CallSessionOrderByWithAggregationInput = {
    id?: SortOrder
    initiatorId?: SortOrder
    conversationId?: SortOrderInput | SortOrder
    mode?: SortOrder
    status?: SortOrder
    livekitRoomName?: SortOrderInput | SortOrder
    startedAt?: SortOrderInput | SortOrder
    answeredAt?: SortOrderInput | SortOrder
    endedAt?: SortOrderInput | SortOrder
    endReason?: SortOrderInput | SortOrder
    lastHeartbeatAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    _count?: CallSessionCountOrderByAggregateInput
    _max?: CallSessionMaxOrderByAggregateInput
    _min?: CallSessionMinOrderByAggregateInput
  }

  export type CallSessionScalarWhereWithAggregatesInput = {
    AND?: CallSessionScalarWhereWithAggregatesInput | CallSessionScalarWhereWithAggregatesInput[]
    OR?: CallSessionScalarWhereWithAggregatesInput[]
    NOT?: CallSessionScalarWhereWithAggregatesInput | CallSessionScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"CallSession"> | string
    initiatorId?: UuidWithAggregatesFilter<"CallSession"> | string
    conversationId?: UuidNullableWithAggregatesFilter<"CallSession"> | string | null
    mode?: StringWithAggregatesFilter<"CallSession"> | string
    status?: StringWithAggregatesFilter<"CallSession"> | string
    livekitRoomName?: StringNullableWithAggregatesFilter<"CallSession"> | string | null
    startedAt?: DateTimeNullableWithAggregatesFilter<"CallSession"> | Date | string | null
    answeredAt?: DateTimeNullableWithAggregatesFilter<"CallSession"> | Date | string | null
    endedAt?: DateTimeNullableWithAggregatesFilter<"CallSession"> | Date | string | null
    endReason?: StringNullableWithAggregatesFilter<"CallSession"> | string | null
    lastHeartbeatAt?: DateTimeNullableWithAggregatesFilter<"CallSession"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"CallSession"> | Date | string
  }

  export type CallParticipantWhereInput = {
    AND?: CallParticipantWhereInput | CallParticipantWhereInput[]
    OR?: CallParticipantWhereInput[]
    NOT?: CallParticipantWhereInput | CallParticipantWhereInput[]
    callId?: UuidFilter<"CallParticipant"> | string
    userId?: UuidFilter<"CallParticipant"> | string
    state?: StringFilter<"CallParticipant"> | string
    joinedAt?: DateTimeNullableFilter<"CallParticipant"> | Date | string | null
    leftAt?: DateTimeNullableFilter<"CallParticipant"> | Date | string | null
    call?: XOR<CallSessionScalarRelationFilter, CallSessionWhereInput>
  }

  export type CallParticipantOrderByWithRelationInput = {
    callId?: SortOrder
    userId?: SortOrder
    state?: SortOrder
    joinedAt?: SortOrderInput | SortOrder
    leftAt?: SortOrderInput | SortOrder
    call?: CallSessionOrderByWithRelationInput
  }

  export type CallParticipantWhereUniqueInput = Prisma.AtLeast<{
    callId_userId?: CallParticipantCallIdUserIdCompoundUniqueInput
    AND?: CallParticipantWhereInput | CallParticipantWhereInput[]
    OR?: CallParticipantWhereInput[]
    NOT?: CallParticipantWhereInput | CallParticipantWhereInput[]
    callId?: UuidFilter<"CallParticipant"> | string
    userId?: UuidFilter<"CallParticipant"> | string
    state?: StringFilter<"CallParticipant"> | string
    joinedAt?: DateTimeNullableFilter<"CallParticipant"> | Date | string | null
    leftAt?: DateTimeNullableFilter<"CallParticipant"> | Date | string | null
    call?: XOR<CallSessionScalarRelationFilter, CallSessionWhereInput>
  }, "callId_userId">

  export type CallParticipantOrderByWithAggregationInput = {
    callId?: SortOrder
    userId?: SortOrder
    state?: SortOrder
    joinedAt?: SortOrderInput | SortOrder
    leftAt?: SortOrderInput | SortOrder
    _count?: CallParticipantCountOrderByAggregateInput
    _max?: CallParticipantMaxOrderByAggregateInput
    _min?: CallParticipantMinOrderByAggregateInput
  }

  export type CallParticipantScalarWhereWithAggregatesInput = {
    AND?: CallParticipantScalarWhereWithAggregatesInput | CallParticipantScalarWhereWithAggregatesInput[]
    OR?: CallParticipantScalarWhereWithAggregatesInput[]
    NOT?: CallParticipantScalarWhereWithAggregatesInput | CallParticipantScalarWhereWithAggregatesInput[]
    callId?: UuidWithAggregatesFilter<"CallParticipant"> | string
    userId?: UuidWithAggregatesFilter<"CallParticipant"> | string
    state?: StringWithAggregatesFilter<"CallParticipant"> | string
    joinedAt?: DateTimeNullableWithAggregatesFilter<"CallParticipant"> | Date | string | null
    leftAt?: DateTimeNullableWithAggregatesFilter<"CallParticipant"> | Date | string | null
  }

  export type CallSignalWhereInput = {
    AND?: CallSignalWhereInput | CallSignalWhereInput[]
    OR?: CallSignalWhereInput[]
    NOT?: CallSignalWhereInput | CallSignalWhereInput[]
    id?: UuidFilter<"CallSignal"> | string
    callId?: UuidFilter<"CallSignal"> | string
    senderId?: UuidFilter<"CallSignal"> | string
    kind?: StringFilter<"CallSignal"> | string
    payload?: JsonFilter<"CallSignal">
    createdAt?: DateTimeFilter<"CallSignal"> | Date | string
    call?: XOR<CallSessionScalarRelationFilter, CallSessionWhereInput>
  }

  export type CallSignalOrderByWithRelationInput = {
    id?: SortOrder
    callId?: SortOrder
    senderId?: SortOrder
    kind?: SortOrder
    payload?: SortOrder
    createdAt?: SortOrder
    call?: CallSessionOrderByWithRelationInput
  }

  export type CallSignalWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: CallSignalWhereInput | CallSignalWhereInput[]
    OR?: CallSignalWhereInput[]
    NOT?: CallSignalWhereInput | CallSignalWhereInput[]
    callId?: UuidFilter<"CallSignal"> | string
    senderId?: UuidFilter<"CallSignal"> | string
    kind?: StringFilter<"CallSignal"> | string
    payload?: JsonFilter<"CallSignal">
    createdAt?: DateTimeFilter<"CallSignal"> | Date | string
    call?: XOR<CallSessionScalarRelationFilter, CallSessionWhereInput>
  }, "id">

  export type CallSignalOrderByWithAggregationInput = {
    id?: SortOrder
    callId?: SortOrder
    senderId?: SortOrder
    kind?: SortOrder
    payload?: SortOrder
    createdAt?: SortOrder
    _count?: CallSignalCountOrderByAggregateInput
    _max?: CallSignalMaxOrderByAggregateInput
    _min?: CallSignalMinOrderByAggregateInput
  }

  export type CallSignalScalarWhereWithAggregatesInput = {
    AND?: CallSignalScalarWhereWithAggregatesInput | CallSignalScalarWhereWithAggregatesInput[]
    OR?: CallSignalScalarWhereWithAggregatesInput[]
    NOT?: CallSignalScalarWhereWithAggregatesInput | CallSignalScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"CallSignal"> | string
    callId?: UuidWithAggregatesFilter<"CallSignal"> | string
    senderId?: UuidWithAggregatesFilter<"CallSignal"> | string
    kind?: StringWithAggregatesFilter<"CallSignal"> | string
    payload?: JsonWithAggregatesFilter<"CallSignal">
    createdAt?: DateTimeWithAggregatesFilter<"CallSignal"> | Date | string
  }

  export type CallOperationWhereInput = {
    AND?: CallOperationWhereInput | CallOperationWhereInput[]
    OR?: CallOperationWhereInput[]
    NOT?: CallOperationWhereInput | CallOperationWhereInput[]
    id?: UuidFilter<"CallOperation"> | string
    userId?: UuidFilter<"CallOperation"> | string
    idempotencyKey?: UuidFilter<"CallOperation"> | string
    callId?: UuidFilter<"CallOperation"> | string
    action?: StringFilter<"CallOperation"> | string
    createdAt?: DateTimeFilter<"CallOperation"> | Date | string
  }

  export type CallOperationOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    callId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type CallOperationWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    userId_idempotencyKey?: CallOperationUserIdIdempotencyKeyCompoundUniqueInput
    AND?: CallOperationWhereInput | CallOperationWhereInput[]
    OR?: CallOperationWhereInput[]
    NOT?: CallOperationWhereInput | CallOperationWhereInput[]
    userId?: UuidFilter<"CallOperation"> | string
    idempotencyKey?: UuidFilter<"CallOperation"> | string
    callId?: UuidFilter<"CallOperation"> | string
    action?: StringFilter<"CallOperation"> | string
    createdAt?: DateTimeFilter<"CallOperation"> | Date | string
  }, "id" | "userId_idempotencyKey">

  export type CallOperationOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    callId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
    _count?: CallOperationCountOrderByAggregateInput
    _max?: CallOperationMaxOrderByAggregateInput
    _min?: CallOperationMinOrderByAggregateInput
  }

  export type CallOperationScalarWhereWithAggregatesInput = {
    AND?: CallOperationScalarWhereWithAggregatesInput | CallOperationScalarWhereWithAggregatesInput[]
    OR?: CallOperationScalarWhereWithAggregatesInput[]
    NOT?: CallOperationScalarWhereWithAggregatesInput | CallOperationScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"CallOperation"> | string
    userId?: UuidWithAggregatesFilter<"CallOperation"> | string
    idempotencyKey?: UuidWithAggregatesFilter<"CallOperation"> | string
    callId?: UuidWithAggregatesFilter<"CallOperation"> | string
    action?: StringWithAggregatesFilter<"CallOperation"> | string
    createdAt?: DateTimeWithAggregatesFilter<"CallOperation"> | Date | string
  }

  export type OutboxEventWhereInput = {
    AND?: OutboxEventWhereInput | OutboxEventWhereInput[]
    OR?: OutboxEventWhereInput[]
    NOT?: OutboxEventWhereInput | OutboxEventWhereInput[]
    id?: UuidFilter<"OutboxEvent"> | string
    topic?: StringFilter<"OutboxEvent"> | string
    aggregateId?: StringFilter<"OutboxEvent"> | string
    payload?: JsonFilter<"OutboxEvent">
    createdAt?: DateTimeFilter<"OutboxEvent"> | Date | string
    publishedAt?: DateTimeNullableFilter<"OutboxEvent"> | Date | string | null
  }

  export type OutboxEventOrderByWithRelationInput = {
    id?: SortOrder
    topic?: SortOrder
    aggregateId?: SortOrder
    payload?: SortOrder
    createdAt?: SortOrder
    publishedAt?: SortOrderInput | SortOrder
  }

  export type OutboxEventWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: OutboxEventWhereInput | OutboxEventWhereInput[]
    OR?: OutboxEventWhereInput[]
    NOT?: OutboxEventWhereInput | OutboxEventWhereInput[]
    topic?: StringFilter<"OutboxEvent"> | string
    aggregateId?: StringFilter<"OutboxEvent"> | string
    payload?: JsonFilter<"OutboxEvent">
    createdAt?: DateTimeFilter<"OutboxEvent"> | Date | string
    publishedAt?: DateTimeNullableFilter<"OutboxEvent"> | Date | string | null
  }, "id">

  export type OutboxEventOrderByWithAggregationInput = {
    id?: SortOrder
    topic?: SortOrder
    aggregateId?: SortOrder
    payload?: SortOrder
    createdAt?: SortOrder
    publishedAt?: SortOrderInput | SortOrder
    _count?: OutboxEventCountOrderByAggregateInput
    _max?: OutboxEventMaxOrderByAggregateInput
    _min?: OutboxEventMinOrderByAggregateInput
  }

  export type OutboxEventScalarWhereWithAggregatesInput = {
    AND?: OutboxEventScalarWhereWithAggregatesInput | OutboxEventScalarWhereWithAggregatesInput[]
    OR?: OutboxEventScalarWhereWithAggregatesInput[]
    NOT?: OutboxEventScalarWhereWithAggregatesInput | OutboxEventScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"OutboxEvent"> | string
    topic?: StringWithAggregatesFilter<"OutboxEvent"> | string
    aggregateId?: StringWithAggregatesFilter<"OutboxEvent"> | string
    payload?: JsonWithAggregatesFilter<"OutboxEvent">
    createdAt?: DateTimeWithAggregatesFilter<"OutboxEvent"> | Date | string
    publishedAt?: DateTimeNullableWithAggregatesFilter<"OutboxEvent"> | Date | string | null
  }

  export type CallSessionCreateInput = {
    id?: string
    initiatorId: string
    conversationId?: string | null
    mode: string
    status?: string
    livekitRoomName?: string | null
    startedAt?: Date | string | null
    answeredAt?: Date | string | null
    endedAt?: Date | string | null
    endReason?: string | null
    lastHeartbeatAt?: Date | string | null
    createdAt?: Date | string
    participants?: CallParticipantCreateNestedManyWithoutCallInput
    signals?: CallSignalCreateNestedManyWithoutCallInput
  }

  export type CallSessionUncheckedCreateInput = {
    id?: string
    initiatorId: string
    conversationId?: string | null
    mode: string
    status?: string
    livekitRoomName?: string | null
    startedAt?: Date | string | null
    answeredAt?: Date | string | null
    endedAt?: Date | string | null
    endReason?: string | null
    lastHeartbeatAt?: Date | string | null
    createdAt?: Date | string
    participants?: CallParticipantUncheckedCreateNestedManyWithoutCallInput
    signals?: CallSignalUncheckedCreateNestedManyWithoutCallInput
  }

  export type CallSessionUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    initiatorId?: StringFieldUpdateOperationsInput | string
    conversationId?: NullableStringFieldUpdateOperationsInput | string | null
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    livekitRoomName?: NullableStringFieldUpdateOperationsInput | string | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    answeredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastHeartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    participants?: CallParticipantUpdateManyWithoutCallNestedInput
    signals?: CallSignalUpdateManyWithoutCallNestedInput
  }

  export type CallSessionUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    initiatorId?: StringFieldUpdateOperationsInput | string
    conversationId?: NullableStringFieldUpdateOperationsInput | string | null
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    livekitRoomName?: NullableStringFieldUpdateOperationsInput | string | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    answeredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastHeartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    participants?: CallParticipantUncheckedUpdateManyWithoutCallNestedInput
    signals?: CallSignalUncheckedUpdateManyWithoutCallNestedInput
  }

  export type CallSessionCreateManyInput = {
    id?: string
    initiatorId: string
    conversationId?: string | null
    mode: string
    status?: string
    livekitRoomName?: string | null
    startedAt?: Date | string | null
    answeredAt?: Date | string | null
    endedAt?: Date | string | null
    endReason?: string | null
    lastHeartbeatAt?: Date | string | null
    createdAt?: Date | string
  }

  export type CallSessionUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    initiatorId?: StringFieldUpdateOperationsInput | string
    conversationId?: NullableStringFieldUpdateOperationsInput | string | null
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    livekitRoomName?: NullableStringFieldUpdateOperationsInput | string | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    answeredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastHeartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CallSessionUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    initiatorId?: StringFieldUpdateOperationsInput | string
    conversationId?: NullableStringFieldUpdateOperationsInput | string | null
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    livekitRoomName?: NullableStringFieldUpdateOperationsInput | string | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    answeredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastHeartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CallParticipantCreateInput = {
    userId: string
    state?: string
    joinedAt?: Date | string | null
    leftAt?: Date | string | null
    call: CallSessionCreateNestedOneWithoutParticipantsInput
  }

  export type CallParticipantUncheckedCreateInput = {
    callId: string
    userId: string
    state?: string
    joinedAt?: Date | string | null
    leftAt?: Date | string | null
  }

  export type CallParticipantUpdateInput = {
    userId?: StringFieldUpdateOperationsInput | string
    state?: StringFieldUpdateOperationsInput | string
    joinedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    leftAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    call?: CallSessionUpdateOneRequiredWithoutParticipantsNestedInput
  }

  export type CallParticipantUncheckedUpdateInput = {
    callId?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    state?: StringFieldUpdateOperationsInput | string
    joinedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    leftAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type CallParticipantCreateManyInput = {
    callId: string
    userId: string
    state?: string
    joinedAt?: Date | string | null
    leftAt?: Date | string | null
  }

  export type CallParticipantUpdateManyMutationInput = {
    userId?: StringFieldUpdateOperationsInput | string
    state?: StringFieldUpdateOperationsInput | string
    joinedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    leftAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type CallParticipantUncheckedUpdateManyInput = {
    callId?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    state?: StringFieldUpdateOperationsInput | string
    joinedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    leftAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type CallSignalCreateInput = {
    id?: string
    senderId: string
    kind: string
    payload: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    call: CallSessionCreateNestedOneWithoutSignalsInput
  }

  export type CallSignalUncheckedCreateInput = {
    id?: string
    callId: string
    senderId: string
    kind: string
    payload: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type CallSignalUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    call?: CallSessionUpdateOneRequiredWithoutSignalsNestedInput
  }

  export type CallSignalUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    callId?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CallSignalCreateManyInput = {
    id?: string
    callId: string
    senderId: string
    kind: string
    payload: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type CallSignalUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CallSignalUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    callId?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CallOperationCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    callId: string
    action: string
    createdAt?: Date | string
  }

  export type CallOperationUncheckedCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    callId: string
    action: string
    createdAt?: Date | string
  }

  export type CallOperationUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    callId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CallOperationUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    callId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CallOperationCreateManyInput = {
    id?: string
    userId: string
    idempotencyKey: string
    callId: string
    action: string
    createdAt?: Date | string
  }

  export type CallOperationUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    callId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CallOperationUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    callId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OutboxEventCreateInput = {
    id?: string
    topic: string
    aggregateId: string
    payload: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    publishedAt?: Date | string | null
  }

  export type OutboxEventUncheckedCreateInput = {
    id?: string
    topic: string
    aggregateId: string
    payload: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    publishedAt?: Date | string | null
  }

  export type OutboxEventUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    aggregateId?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    publishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type OutboxEventUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    aggregateId?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    publishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type OutboxEventCreateManyInput = {
    id?: string
    topic: string
    aggregateId: string
    payload: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    publishedAt?: Date | string | null
  }

  export type OutboxEventUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    aggregateId?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    publishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type OutboxEventUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    aggregateId?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    publishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type UuidFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedUuidFilter<$PrismaModel> | string
  }

  export type UuidNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedUuidNullableFilter<$PrismaModel> | string | null
  }

  export type StringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type StringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type DateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type DateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type CallParticipantListRelationFilter = {
    every?: CallParticipantWhereInput
    some?: CallParticipantWhereInput
    none?: CallParticipantWhereInput
  }

  export type CallSignalListRelationFilter = {
    every?: CallSignalWhereInput
    some?: CallSignalWhereInput
    none?: CallSignalWhereInput
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type CallParticipantOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type CallSignalOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type CallSessionCountOrderByAggregateInput = {
    id?: SortOrder
    initiatorId?: SortOrder
    conversationId?: SortOrder
    mode?: SortOrder
    status?: SortOrder
    livekitRoomName?: SortOrder
    startedAt?: SortOrder
    answeredAt?: SortOrder
    endedAt?: SortOrder
    endReason?: SortOrder
    lastHeartbeatAt?: SortOrder
    createdAt?: SortOrder
  }

  export type CallSessionMaxOrderByAggregateInput = {
    id?: SortOrder
    initiatorId?: SortOrder
    conversationId?: SortOrder
    mode?: SortOrder
    status?: SortOrder
    livekitRoomName?: SortOrder
    startedAt?: SortOrder
    answeredAt?: SortOrder
    endedAt?: SortOrder
    endReason?: SortOrder
    lastHeartbeatAt?: SortOrder
    createdAt?: SortOrder
  }

  export type CallSessionMinOrderByAggregateInput = {
    id?: SortOrder
    initiatorId?: SortOrder
    conversationId?: SortOrder
    mode?: SortOrder
    status?: SortOrder
    livekitRoomName?: SortOrder
    startedAt?: SortOrder
    answeredAt?: SortOrder
    endedAt?: SortOrder
    endReason?: SortOrder
    lastHeartbeatAt?: SortOrder
    createdAt?: SortOrder
  }

  export type UuidWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedUuidWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type UuidNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedUuidNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type StringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type StringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type DateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type DateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type CallSessionScalarRelationFilter = {
    is?: CallSessionWhereInput
    isNot?: CallSessionWhereInput
  }

  export type CallParticipantCallIdUserIdCompoundUniqueInput = {
    callId: string
    userId: string
  }

  export type CallParticipantCountOrderByAggregateInput = {
    callId?: SortOrder
    userId?: SortOrder
    state?: SortOrder
    joinedAt?: SortOrder
    leftAt?: SortOrder
  }

  export type CallParticipantMaxOrderByAggregateInput = {
    callId?: SortOrder
    userId?: SortOrder
    state?: SortOrder
    joinedAt?: SortOrder
    leftAt?: SortOrder
  }

  export type CallParticipantMinOrderByAggregateInput = {
    callId?: SortOrder
    userId?: SortOrder
    state?: SortOrder
    joinedAt?: SortOrder
    leftAt?: SortOrder
  }
  export type JsonFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<JsonFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonFilterBase<$PrismaModel>>, 'path'>>

  export type JsonFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type CallSignalCountOrderByAggregateInput = {
    id?: SortOrder
    callId?: SortOrder
    senderId?: SortOrder
    kind?: SortOrder
    payload?: SortOrder
    createdAt?: SortOrder
  }

  export type CallSignalMaxOrderByAggregateInput = {
    id?: SortOrder
    callId?: SortOrder
    senderId?: SortOrder
    kind?: SortOrder
    createdAt?: SortOrder
  }

  export type CallSignalMinOrderByAggregateInput = {
    id?: SortOrder
    callId?: SortOrder
    senderId?: SortOrder
    kind?: SortOrder
    createdAt?: SortOrder
  }
  export type JsonWithAggregatesFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<JsonWithAggregatesFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonWithAggregatesFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonWithAggregatesFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonWithAggregatesFilterBase<$PrismaModel>>, 'path'>>

  export type JsonWithAggregatesFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedJsonFilter<$PrismaModel>
    _max?: NestedJsonFilter<$PrismaModel>
  }

  export type CallOperationUserIdIdempotencyKeyCompoundUniqueInput = {
    userId: string
    idempotencyKey: string
  }

  export type CallOperationCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    callId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type CallOperationMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    callId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type CallOperationMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    callId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type OutboxEventCountOrderByAggregateInput = {
    id?: SortOrder
    topic?: SortOrder
    aggregateId?: SortOrder
    payload?: SortOrder
    createdAt?: SortOrder
    publishedAt?: SortOrder
  }

  export type OutboxEventMaxOrderByAggregateInput = {
    id?: SortOrder
    topic?: SortOrder
    aggregateId?: SortOrder
    createdAt?: SortOrder
    publishedAt?: SortOrder
  }

  export type OutboxEventMinOrderByAggregateInput = {
    id?: SortOrder
    topic?: SortOrder
    aggregateId?: SortOrder
    createdAt?: SortOrder
    publishedAt?: SortOrder
  }

  export type CallParticipantCreateNestedManyWithoutCallInput = {
    create?: XOR<CallParticipantCreateWithoutCallInput, CallParticipantUncheckedCreateWithoutCallInput> | CallParticipantCreateWithoutCallInput[] | CallParticipantUncheckedCreateWithoutCallInput[]
    connectOrCreate?: CallParticipantCreateOrConnectWithoutCallInput | CallParticipantCreateOrConnectWithoutCallInput[]
    createMany?: CallParticipantCreateManyCallInputEnvelope
    connect?: CallParticipantWhereUniqueInput | CallParticipantWhereUniqueInput[]
  }

  export type CallSignalCreateNestedManyWithoutCallInput = {
    create?: XOR<CallSignalCreateWithoutCallInput, CallSignalUncheckedCreateWithoutCallInput> | CallSignalCreateWithoutCallInput[] | CallSignalUncheckedCreateWithoutCallInput[]
    connectOrCreate?: CallSignalCreateOrConnectWithoutCallInput | CallSignalCreateOrConnectWithoutCallInput[]
    createMany?: CallSignalCreateManyCallInputEnvelope
    connect?: CallSignalWhereUniqueInput | CallSignalWhereUniqueInput[]
  }

  export type CallParticipantUncheckedCreateNestedManyWithoutCallInput = {
    create?: XOR<CallParticipantCreateWithoutCallInput, CallParticipantUncheckedCreateWithoutCallInput> | CallParticipantCreateWithoutCallInput[] | CallParticipantUncheckedCreateWithoutCallInput[]
    connectOrCreate?: CallParticipantCreateOrConnectWithoutCallInput | CallParticipantCreateOrConnectWithoutCallInput[]
    createMany?: CallParticipantCreateManyCallInputEnvelope
    connect?: CallParticipantWhereUniqueInput | CallParticipantWhereUniqueInput[]
  }

  export type CallSignalUncheckedCreateNestedManyWithoutCallInput = {
    create?: XOR<CallSignalCreateWithoutCallInput, CallSignalUncheckedCreateWithoutCallInput> | CallSignalCreateWithoutCallInput[] | CallSignalUncheckedCreateWithoutCallInput[]
    connectOrCreate?: CallSignalCreateOrConnectWithoutCallInput | CallSignalCreateOrConnectWithoutCallInput[]
    createMany?: CallSignalCreateManyCallInputEnvelope
    connect?: CallSignalWhereUniqueInput | CallSignalWhereUniqueInput[]
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type CallParticipantUpdateManyWithoutCallNestedInput = {
    create?: XOR<CallParticipantCreateWithoutCallInput, CallParticipantUncheckedCreateWithoutCallInput> | CallParticipantCreateWithoutCallInput[] | CallParticipantUncheckedCreateWithoutCallInput[]
    connectOrCreate?: CallParticipantCreateOrConnectWithoutCallInput | CallParticipantCreateOrConnectWithoutCallInput[]
    upsert?: CallParticipantUpsertWithWhereUniqueWithoutCallInput | CallParticipantUpsertWithWhereUniqueWithoutCallInput[]
    createMany?: CallParticipantCreateManyCallInputEnvelope
    set?: CallParticipantWhereUniqueInput | CallParticipantWhereUniqueInput[]
    disconnect?: CallParticipantWhereUniqueInput | CallParticipantWhereUniqueInput[]
    delete?: CallParticipantWhereUniqueInput | CallParticipantWhereUniqueInput[]
    connect?: CallParticipantWhereUniqueInput | CallParticipantWhereUniqueInput[]
    update?: CallParticipantUpdateWithWhereUniqueWithoutCallInput | CallParticipantUpdateWithWhereUniqueWithoutCallInput[]
    updateMany?: CallParticipantUpdateManyWithWhereWithoutCallInput | CallParticipantUpdateManyWithWhereWithoutCallInput[]
    deleteMany?: CallParticipantScalarWhereInput | CallParticipantScalarWhereInput[]
  }

  export type CallSignalUpdateManyWithoutCallNestedInput = {
    create?: XOR<CallSignalCreateWithoutCallInput, CallSignalUncheckedCreateWithoutCallInput> | CallSignalCreateWithoutCallInput[] | CallSignalUncheckedCreateWithoutCallInput[]
    connectOrCreate?: CallSignalCreateOrConnectWithoutCallInput | CallSignalCreateOrConnectWithoutCallInput[]
    upsert?: CallSignalUpsertWithWhereUniqueWithoutCallInput | CallSignalUpsertWithWhereUniqueWithoutCallInput[]
    createMany?: CallSignalCreateManyCallInputEnvelope
    set?: CallSignalWhereUniqueInput | CallSignalWhereUniqueInput[]
    disconnect?: CallSignalWhereUniqueInput | CallSignalWhereUniqueInput[]
    delete?: CallSignalWhereUniqueInput | CallSignalWhereUniqueInput[]
    connect?: CallSignalWhereUniqueInput | CallSignalWhereUniqueInput[]
    update?: CallSignalUpdateWithWhereUniqueWithoutCallInput | CallSignalUpdateWithWhereUniqueWithoutCallInput[]
    updateMany?: CallSignalUpdateManyWithWhereWithoutCallInput | CallSignalUpdateManyWithWhereWithoutCallInput[]
    deleteMany?: CallSignalScalarWhereInput | CallSignalScalarWhereInput[]
  }

  export type CallParticipantUncheckedUpdateManyWithoutCallNestedInput = {
    create?: XOR<CallParticipantCreateWithoutCallInput, CallParticipantUncheckedCreateWithoutCallInput> | CallParticipantCreateWithoutCallInput[] | CallParticipantUncheckedCreateWithoutCallInput[]
    connectOrCreate?: CallParticipantCreateOrConnectWithoutCallInput | CallParticipantCreateOrConnectWithoutCallInput[]
    upsert?: CallParticipantUpsertWithWhereUniqueWithoutCallInput | CallParticipantUpsertWithWhereUniqueWithoutCallInput[]
    createMany?: CallParticipantCreateManyCallInputEnvelope
    set?: CallParticipantWhereUniqueInput | CallParticipantWhereUniqueInput[]
    disconnect?: CallParticipantWhereUniqueInput | CallParticipantWhereUniqueInput[]
    delete?: CallParticipantWhereUniqueInput | CallParticipantWhereUniqueInput[]
    connect?: CallParticipantWhereUniqueInput | CallParticipantWhereUniqueInput[]
    update?: CallParticipantUpdateWithWhereUniqueWithoutCallInput | CallParticipantUpdateWithWhereUniqueWithoutCallInput[]
    updateMany?: CallParticipantUpdateManyWithWhereWithoutCallInput | CallParticipantUpdateManyWithWhereWithoutCallInput[]
    deleteMany?: CallParticipantScalarWhereInput | CallParticipantScalarWhereInput[]
  }

  export type CallSignalUncheckedUpdateManyWithoutCallNestedInput = {
    create?: XOR<CallSignalCreateWithoutCallInput, CallSignalUncheckedCreateWithoutCallInput> | CallSignalCreateWithoutCallInput[] | CallSignalUncheckedCreateWithoutCallInput[]
    connectOrCreate?: CallSignalCreateOrConnectWithoutCallInput | CallSignalCreateOrConnectWithoutCallInput[]
    upsert?: CallSignalUpsertWithWhereUniqueWithoutCallInput | CallSignalUpsertWithWhereUniqueWithoutCallInput[]
    createMany?: CallSignalCreateManyCallInputEnvelope
    set?: CallSignalWhereUniqueInput | CallSignalWhereUniqueInput[]
    disconnect?: CallSignalWhereUniqueInput | CallSignalWhereUniqueInput[]
    delete?: CallSignalWhereUniqueInput | CallSignalWhereUniqueInput[]
    connect?: CallSignalWhereUniqueInput | CallSignalWhereUniqueInput[]
    update?: CallSignalUpdateWithWhereUniqueWithoutCallInput | CallSignalUpdateWithWhereUniqueWithoutCallInput[]
    updateMany?: CallSignalUpdateManyWithWhereWithoutCallInput | CallSignalUpdateManyWithWhereWithoutCallInput[]
    deleteMany?: CallSignalScalarWhereInput | CallSignalScalarWhereInput[]
  }

  export type CallSessionCreateNestedOneWithoutParticipantsInput = {
    create?: XOR<CallSessionCreateWithoutParticipantsInput, CallSessionUncheckedCreateWithoutParticipantsInput>
    connectOrCreate?: CallSessionCreateOrConnectWithoutParticipantsInput
    connect?: CallSessionWhereUniqueInput
  }

  export type CallSessionUpdateOneRequiredWithoutParticipantsNestedInput = {
    create?: XOR<CallSessionCreateWithoutParticipantsInput, CallSessionUncheckedCreateWithoutParticipantsInput>
    connectOrCreate?: CallSessionCreateOrConnectWithoutParticipantsInput
    upsert?: CallSessionUpsertWithoutParticipantsInput
    connect?: CallSessionWhereUniqueInput
    update?: XOR<XOR<CallSessionUpdateToOneWithWhereWithoutParticipantsInput, CallSessionUpdateWithoutParticipantsInput>, CallSessionUncheckedUpdateWithoutParticipantsInput>
  }

  export type CallSessionCreateNestedOneWithoutSignalsInput = {
    create?: XOR<CallSessionCreateWithoutSignalsInput, CallSessionUncheckedCreateWithoutSignalsInput>
    connectOrCreate?: CallSessionCreateOrConnectWithoutSignalsInput
    connect?: CallSessionWhereUniqueInput
  }

  export type CallSessionUpdateOneRequiredWithoutSignalsNestedInput = {
    create?: XOR<CallSessionCreateWithoutSignalsInput, CallSessionUncheckedCreateWithoutSignalsInput>
    connectOrCreate?: CallSessionCreateOrConnectWithoutSignalsInput
    upsert?: CallSessionUpsertWithoutSignalsInput
    connect?: CallSessionWhereUniqueInput
    update?: XOR<XOR<CallSessionUpdateToOneWithWhereWithoutSignalsInput, CallSessionUpdateWithoutSignalsInput>, CallSessionUncheckedUpdateWithoutSignalsInput>
  }

  export type NestedUuidFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedUuidFilter<$PrismaModel> | string
  }

  export type NestedUuidNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedUuidNullableFilter<$PrismaModel> | string | null
  }

  export type NestedStringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type NestedStringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type NestedDateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type NestedDateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type NestedUuidWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedUuidWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type NestedIntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type NestedUuidNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedUuidNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type NestedIntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type NestedStringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type NestedStringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type NestedDateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type NestedDateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }
  export type NestedJsonFilter<$PrismaModel = never> =
    | PatchUndefined<
        Either<Required<NestedJsonFilterBase<$PrismaModel>>, Exclude<keyof Required<NestedJsonFilterBase<$PrismaModel>>, 'path'>>,
        Required<NestedJsonFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<NestedJsonFilterBase<$PrismaModel>>, 'path'>>

  export type NestedJsonFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    mode?: QueryMode | EnumQueryModeFieldRefInput<$PrismaModel>
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type CallParticipantCreateWithoutCallInput = {
    userId: string
    state?: string
    joinedAt?: Date | string | null
    leftAt?: Date | string | null
  }

  export type CallParticipantUncheckedCreateWithoutCallInput = {
    userId: string
    state?: string
    joinedAt?: Date | string | null
    leftAt?: Date | string | null
  }

  export type CallParticipantCreateOrConnectWithoutCallInput = {
    where: CallParticipantWhereUniqueInput
    create: XOR<CallParticipantCreateWithoutCallInput, CallParticipantUncheckedCreateWithoutCallInput>
  }

  export type CallParticipantCreateManyCallInputEnvelope = {
    data: CallParticipantCreateManyCallInput | CallParticipantCreateManyCallInput[]
    skipDuplicates?: boolean
  }

  export type CallSignalCreateWithoutCallInput = {
    id?: string
    senderId: string
    kind: string
    payload: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type CallSignalUncheckedCreateWithoutCallInput = {
    id?: string
    senderId: string
    kind: string
    payload: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type CallSignalCreateOrConnectWithoutCallInput = {
    where: CallSignalWhereUniqueInput
    create: XOR<CallSignalCreateWithoutCallInput, CallSignalUncheckedCreateWithoutCallInput>
  }

  export type CallSignalCreateManyCallInputEnvelope = {
    data: CallSignalCreateManyCallInput | CallSignalCreateManyCallInput[]
    skipDuplicates?: boolean
  }

  export type CallParticipantUpsertWithWhereUniqueWithoutCallInput = {
    where: CallParticipantWhereUniqueInput
    update: XOR<CallParticipantUpdateWithoutCallInput, CallParticipantUncheckedUpdateWithoutCallInput>
    create: XOR<CallParticipantCreateWithoutCallInput, CallParticipantUncheckedCreateWithoutCallInput>
  }

  export type CallParticipantUpdateWithWhereUniqueWithoutCallInput = {
    where: CallParticipantWhereUniqueInput
    data: XOR<CallParticipantUpdateWithoutCallInput, CallParticipantUncheckedUpdateWithoutCallInput>
  }

  export type CallParticipantUpdateManyWithWhereWithoutCallInput = {
    where: CallParticipantScalarWhereInput
    data: XOR<CallParticipantUpdateManyMutationInput, CallParticipantUncheckedUpdateManyWithoutCallInput>
  }

  export type CallParticipantScalarWhereInput = {
    AND?: CallParticipantScalarWhereInput | CallParticipantScalarWhereInput[]
    OR?: CallParticipantScalarWhereInput[]
    NOT?: CallParticipantScalarWhereInput | CallParticipantScalarWhereInput[]
    callId?: UuidFilter<"CallParticipant"> | string
    userId?: UuidFilter<"CallParticipant"> | string
    state?: StringFilter<"CallParticipant"> | string
    joinedAt?: DateTimeNullableFilter<"CallParticipant"> | Date | string | null
    leftAt?: DateTimeNullableFilter<"CallParticipant"> | Date | string | null
  }

  export type CallSignalUpsertWithWhereUniqueWithoutCallInput = {
    where: CallSignalWhereUniqueInput
    update: XOR<CallSignalUpdateWithoutCallInput, CallSignalUncheckedUpdateWithoutCallInput>
    create: XOR<CallSignalCreateWithoutCallInput, CallSignalUncheckedCreateWithoutCallInput>
  }

  export type CallSignalUpdateWithWhereUniqueWithoutCallInput = {
    where: CallSignalWhereUniqueInput
    data: XOR<CallSignalUpdateWithoutCallInput, CallSignalUncheckedUpdateWithoutCallInput>
  }

  export type CallSignalUpdateManyWithWhereWithoutCallInput = {
    where: CallSignalScalarWhereInput
    data: XOR<CallSignalUpdateManyMutationInput, CallSignalUncheckedUpdateManyWithoutCallInput>
  }

  export type CallSignalScalarWhereInput = {
    AND?: CallSignalScalarWhereInput | CallSignalScalarWhereInput[]
    OR?: CallSignalScalarWhereInput[]
    NOT?: CallSignalScalarWhereInput | CallSignalScalarWhereInput[]
    id?: UuidFilter<"CallSignal"> | string
    callId?: UuidFilter<"CallSignal"> | string
    senderId?: UuidFilter<"CallSignal"> | string
    kind?: StringFilter<"CallSignal"> | string
    payload?: JsonFilter<"CallSignal">
    createdAt?: DateTimeFilter<"CallSignal"> | Date | string
  }

  export type CallSessionCreateWithoutParticipantsInput = {
    id?: string
    initiatorId: string
    conversationId?: string | null
    mode: string
    status?: string
    livekitRoomName?: string | null
    startedAt?: Date | string | null
    answeredAt?: Date | string | null
    endedAt?: Date | string | null
    endReason?: string | null
    lastHeartbeatAt?: Date | string | null
    createdAt?: Date | string
    signals?: CallSignalCreateNestedManyWithoutCallInput
  }

  export type CallSessionUncheckedCreateWithoutParticipantsInput = {
    id?: string
    initiatorId: string
    conversationId?: string | null
    mode: string
    status?: string
    livekitRoomName?: string | null
    startedAt?: Date | string | null
    answeredAt?: Date | string | null
    endedAt?: Date | string | null
    endReason?: string | null
    lastHeartbeatAt?: Date | string | null
    createdAt?: Date | string
    signals?: CallSignalUncheckedCreateNestedManyWithoutCallInput
  }

  export type CallSessionCreateOrConnectWithoutParticipantsInput = {
    where: CallSessionWhereUniqueInput
    create: XOR<CallSessionCreateWithoutParticipantsInput, CallSessionUncheckedCreateWithoutParticipantsInput>
  }

  export type CallSessionUpsertWithoutParticipantsInput = {
    update: XOR<CallSessionUpdateWithoutParticipantsInput, CallSessionUncheckedUpdateWithoutParticipantsInput>
    create: XOR<CallSessionCreateWithoutParticipantsInput, CallSessionUncheckedCreateWithoutParticipantsInput>
    where?: CallSessionWhereInput
  }

  export type CallSessionUpdateToOneWithWhereWithoutParticipantsInput = {
    where?: CallSessionWhereInput
    data: XOR<CallSessionUpdateWithoutParticipantsInput, CallSessionUncheckedUpdateWithoutParticipantsInput>
  }

  export type CallSessionUpdateWithoutParticipantsInput = {
    id?: StringFieldUpdateOperationsInput | string
    initiatorId?: StringFieldUpdateOperationsInput | string
    conversationId?: NullableStringFieldUpdateOperationsInput | string | null
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    livekitRoomName?: NullableStringFieldUpdateOperationsInput | string | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    answeredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastHeartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    signals?: CallSignalUpdateManyWithoutCallNestedInput
  }

  export type CallSessionUncheckedUpdateWithoutParticipantsInput = {
    id?: StringFieldUpdateOperationsInput | string
    initiatorId?: StringFieldUpdateOperationsInput | string
    conversationId?: NullableStringFieldUpdateOperationsInput | string | null
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    livekitRoomName?: NullableStringFieldUpdateOperationsInput | string | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    answeredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastHeartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    signals?: CallSignalUncheckedUpdateManyWithoutCallNestedInput
  }

  export type CallSessionCreateWithoutSignalsInput = {
    id?: string
    initiatorId: string
    conversationId?: string | null
    mode: string
    status?: string
    livekitRoomName?: string | null
    startedAt?: Date | string | null
    answeredAt?: Date | string | null
    endedAt?: Date | string | null
    endReason?: string | null
    lastHeartbeatAt?: Date | string | null
    createdAt?: Date | string
    participants?: CallParticipantCreateNestedManyWithoutCallInput
  }

  export type CallSessionUncheckedCreateWithoutSignalsInput = {
    id?: string
    initiatorId: string
    conversationId?: string | null
    mode: string
    status?: string
    livekitRoomName?: string | null
    startedAt?: Date | string | null
    answeredAt?: Date | string | null
    endedAt?: Date | string | null
    endReason?: string | null
    lastHeartbeatAt?: Date | string | null
    createdAt?: Date | string
    participants?: CallParticipantUncheckedCreateNestedManyWithoutCallInput
  }

  export type CallSessionCreateOrConnectWithoutSignalsInput = {
    where: CallSessionWhereUniqueInput
    create: XOR<CallSessionCreateWithoutSignalsInput, CallSessionUncheckedCreateWithoutSignalsInput>
  }

  export type CallSessionUpsertWithoutSignalsInput = {
    update: XOR<CallSessionUpdateWithoutSignalsInput, CallSessionUncheckedUpdateWithoutSignalsInput>
    create: XOR<CallSessionCreateWithoutSignalsInput, CallSessionUncheckedCreateWithoutSignalsInput>
    where?: CallSessionWhereInput
  }

  export type CallSessionUpdateToOneWithWhereWithoutSignalsInput = {
    where?: CallSessionWhereInput
    data: XOR<CallSessionUpdateWithoutSignalsInput, CallSessionUncheckedUpdateWithoutSignalsInput>
  }

  export type CallSessionUpdateWithoutSignalsInput = {
    id?: StringFieldUpdateOperationsInput | string
    initiatorId?: StringFieldUpdateOperationsInput | string
    conversationId?: NullableStringFieldUpdateOperationsInput | string | null
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    livekitRoomName?: NullableStringFieldUpdateOperationsInput | string | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    answeredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastHeartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    participants?: CallParticipantUpdateManyWithoutCallNestedInput
  }

  export type CallSessionUncheckedUpdateWithoutSignalsInput = {
    id?: StringFieldUpdateOperationsInput | string
    initiatorId?: StringFieldUpdateOperationsInput | string
    conversationId?: NullableStringFieldUpdateOperationsInput | string | null
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    livekitRoomName?: NullableStringFieldUpdateOperationsInput | string | null
    startedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    answeredAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    endReason?: NullableStringFieldUpdateOperationsInput | string | null
    lastHeartbeatAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    participants?: CallParticipantUncheckedUpdateManyWithoutCallNestedInput
  }

  export type CallParticipantCreateManyCallInput = {
    userId: string
    state?: string
    joinedAt?: Date | string | null
    leftAt?: Date | string | null
  }

  export type CallSignalCreateManyCallInput = {
    id?: string
    senderId: string
    kind: string
    payload: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type CallParticipantUpdateWithoutCallInput = {
    userId?: StringFieldUpdateOperationsInput | string
    state?: StringFieldUpdateOperationsInput | string
    joinedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    leftAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type CallParticipantUncheckedUpdateWithoutCallInput = {
    userId?: StringFieldUpdateOperationsInput | string
    state?: StringFieldUpdateOperationsInput | string
    joinedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    leftAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type CallParticipantUncheckedUpdateManyWithoutCallInput = {
    userId?: StringFieldUpdateOperationsInput | string
    state?: StringFieldUpdateOperationsInput | string
    joinedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    leftAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type CallSignalUpdateWithoutCallInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CallSignalUncheckedUpdateWithoutCallInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CallSignalUncheckedUpdateManyWithoutCallInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }



  /**
   * Batch Payload for updateMany & deleteMany & createMany
   */

  export type BatchPayload = {
    count: number
  }

  /**
   * DMMF
   */
  export const dmmf: runtime.BaseDMMF
}