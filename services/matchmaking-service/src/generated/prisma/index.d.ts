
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
 * Model BlindDateSession
 * 
 */
export type BlindDateSession = $Result.DefaultSelection<Prisma.$BlindDateSessionPayload>
/**
 * Model BlindDateParticipant
 * 
 */
export type BlindDateParticipant = $Result.DefaultSelection<Prisma.$BlindDateParticipantPayload>
/**
 * Model BlindDateMessage
 * 
 */
export type BlindDateMessage = $Result.DefaultSelection<Prisma.$BlindDateMessagePayload>
/**
 * Model MatchmakingOperation
 * 
 */
export type MatchmakingOperation = $Result.DefaultSelection<Prisma.$MatchmakingOperationPayload>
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
 * // Fetch zero or more BlindDateSessions
 * const blindDateSessions = await prisma.blindDateSession.findMany()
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
   * // Fetch zero or more BlindDateSessions
   * const blindDateSessions = await prisma.blindDateSession.findMany()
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
   * `prisma.blindDateSession`: Exposes CRUD operations for the **BlindDateSession** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more BlindDateSessions
    * const blindDateSessions = await prisma.blindDateSession.findMany()
    * ```
    */
  get blindDateSession(): Prisma.BlindDateSessionDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.blindDateParticipant`: Exposes CRUD operations for the **BlindDateParticipant** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more BlindDateParticipants
    * const blindDateParticipants = await prisma.blindDateParticipant.findMany()
    * ```
    */
  get blindDateParticipant(): Prisma.BlindDateParticipantDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.blindDateMessage`: Exposes CRUD operations for the **BlindDateMessage** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more BlindDateMessages
    * const blindDateMessages = await prisma.blindDateMessage.findMany()
    * ```
    */
  get blindDateMessage(): Prisma.BlindDateMessageDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.matchmakingOperation`: Exposes CRUD operations for the **MatchmakingOperation** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more MatchmakingOperations
    * const matchmakingOperations = await prisma.matchmakingOperation.findMany()
    * ```
    */
  get matchmakingOperation(): Prisma.MatchmakingOperationDelegate<ExtArgs, ClientOptions>;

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
    BlindDateSession: 'BlindDateSession',
    BlindDateParticipant: 'BlindDateParticipant',
    BlindDateMessage: 'BlindDateMessage',
    MatchmakingOperation: 'MatchmakingOperation',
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
      modelProps: "blindDateSession" | "blindDateParticipant" | "blindDateMessage" | "matchmakingOperation" | "outboxEvent"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      BlindDateSession: {
        payload: Prisma.$BlindDateSessionPayload<ExtArgs>
        fields: Prisma.BlindDateSessionFieldRefs
        operations: {
          findUnique: {
            args: Prisma.BlindDateSessionFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateSessionPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.BlindDateSessionFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateSessionPayload>
          }
          findFirst: {
            args: Prisma.BlindDateSessionFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateSessionPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.BlindDateSessionFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateSessionPayload>
          }
          findMany: {
            args: Prisma.BlindDateSessionFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateSessionPayload>[]
          }
          create: {
            args: Prisma.BlindDateSessionCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateSessionPayload>
          }
          createMany: {
            args: Prisma.BlindDateSessionCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.BlindDateSessionCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateSessionPayload>[]
          }
          delete: {
            args: Prisma.BlindDateSessionDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateSessionPayload>
          }
          update: {
            args: Prisma.BlindDateSessionUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateSessionPayload>
          }
          deleteMany: {
            args: Prisma.BlindDateSessionDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.BlindDateSessionUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.BlindDateSessionUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateSessionPayload>[]
          }
          upsert: {
            args: Prisma.BlindDateSessionUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateSessionPayload>
          }
          aggregate: {
            args: Prisma.BlindDateSessionAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateBlindDateSession>
          }
          groupBy: {
            args: Prisma.BlindDateSessionGroupByArgs<ExtArgs>
            result: $Utils.Optional<BlindDateSessionGroupByOutputType>[]
          }
          count: {
            args: Prisma.BlindDateSessionCountArgs<ExtArgs>
            result: $Utils.Optional<BlindDateSessionCountAggregateOutputType> | number
          }
        }
      }
      BlindDateParticipant: {
        payload: Prisma.$BlindDateParticipantPayload<ExtArgs>
        fields: Prisma.BlindDateParticipantFieldRefs
        operations: {
          findUnique: {
            args: Prisma.BlindDateParticipantFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateParticipantPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.BlindDateParticipantFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateParticipantPayload>
          }
          findFirst: {
            args: Prisma.BlindDateParticipantFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateParticipantPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.BlindDateParticipantFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateParticipantPayload>
          }
          findMany: {
            args: Prisma.BlindDateParticipantFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateParticipantPayload>[]
          }
          create: {
            args: Prisma.BlindDateParticipantCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateParticipantPayload>
          }
          createMany: {
            args: Prisma.BlindDateParticipantCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.BlindDateParticipantCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateParticipantPayload>[]
          }
          delete: {
            args: Prisma.BlindDateParticipantDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateParticipantPayload>
          }
          update: {
            args: Prisma.BlindDateParticipantUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateParticipantPayload>
          }
          deleteMany: {
            args: Prisma.BlindDateParticipantDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.BlindDateParticipantUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.BlindDateParticipantUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateParticipantPayload>[]
          }
          upsert: {
            args: Prisma.BlindDateParticipantUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateParticipantPayload>
          }
          aggregate: {
            args: Prisma.BlindDateParticipantAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateBlindDateParticipant>
          }
          groupBy: {
            args: Prisma.BlindDateParticipantGroupByArgs<ExtArgs>
            result: $Utils.Optional<BlindDateParticipantGroupByOutputType>[]
          }
          count: {
            args: Prisma.BlindDateParticipantCountArgs<ExtArgs>
            result: $Utils.Optional<BlindDateParticipantCountAggregateOutputType> | number
          }
        }
      }
      BlindDateMessage: {
        payload: Prisma.$BlindDateMessagePayload<ExtArgs>
        fields: Prisma.BlindDateMessageFieldRefs
        operations: {
          findUnique: {
            args: Prisma.BlindDateMessageFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateMessagePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.BlindDateMessageFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateMessagePayload>
          }
          findFirst: {
            args: Prisma.BlindDateMessageFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateMessagePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.BlindDateMessageFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateMessagePayload>
          }
          findMany: {
            args: Prisma.BlindDateMessageFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateMessagePayload>[]
          }
          create: {
            args: Prisma.BlindDateMessageCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateMessagePayload>
          }
          createMany: {
            args: Prisma.BlindDateMessageCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.BlindDateMessageCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateMessagePayload>[]
          }
          delete: {
            args: Prisma.BlindDateMessageDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateMessagePayload>
          }
          update: {
            args: Prisma.BlindDateMessageUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateMessagePayload>
          }
          deleteMany: {
            args: Prisma.BlindDateMessageDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.BlindDateMessageUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.BlindDateMessageUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateMessagePayload>[]
          }
          upsert: {
            args: Prisma.BlindDateMessageUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$BlindDateMessagePayload>
          }
          aggregate: {
            args: Prisma.BlindDateMessageAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateBlindDateMessage>
          }
          groupBy: {
            args: Prisma.BlindDateMessageGroupByArgs<ExtArgs>
            result: $Utils.Optional<BlindDateMessageGroupByOutputType>[]
          }
          count: {
            args: Prisma.BlindDateMessageCountArgs<ExtArgs>
            result: $Utils.Optional<BlindDateMessageCountAggregateOutputType> | number
          }
        }
      }
      MatchmakingOperation: {
        payload: Prisma.$MatchmakingOperationPayload<ExtArgs>
        fields: Prisma.MatchmakingOperationFieldRefs
        operations: {
          findUnique: {
            args: Prisma.MatchmakingOperationFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MatchmakingOperationPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.MatchmakingOperationFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MatchmakingOperationPayload>
          }
          findFirst: {
            args: Prisma.MatchmakingOperationFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MatchmakingOperationPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.MatchmakingOperationFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MatchmakingOperationPayload>
          }
          findMany: {
            args: Prisma.MatchmakingOperationFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MatchmakingOperationPayload>[]
          }
          create: {
            args: Prisma.MatchmakingOperationCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MatchmakingOperationPayload>
          }
          createMany: {
            args: Prisma.MatchmakingOperationCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.MatchmakingOperationCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MatchmakingOperationPayload>[]
          }
          delete: {
            args: Prisma.MatchmakingOperationDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MatchmakingOperationPayload>
          }
          update: {
            args: Prisma.MatchmakingOperationUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MatchmakingOperationPayload>
          }
          deleteMany: {
            args: Prisma.MatchmakingOperationDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.MatchmakingOperationUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.MatchmakingOperationUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MatchmakingOperationPayload>[]
          }
          upsert: {
            args: Prisma.MatchmakingOperationUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MatchmakingOperationPayload>
          }
          aggregate: {
            args: Prisma.MatchmakingOperationAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateMatchmakingOperation>
          }
          groupBy: {
            args: Prisma.MatchmakingOperationGroupByArgs<ExtArgs>
            result: $Utils.Optional<MatchmakingOperationGroupByOutputType>[]
          }
          count: {
            args: Prisma.MatchmakingOperationCountArgs<ExtArgs>
            result: $Utils.Optional<MatchmakingOperationCountAggregateOutputType> | number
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
    blindDateSession?: BlindDateSessionOmit
    blindDateParticipant?: BlindDateParticipantOmit
    blindDateMessage?: BlindDateMessageOmit
    matchmakingOperation?: MatchmakingOperationOmit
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
   * Count Type BlindDateSessionCountOutputType
   */

  export type BlindDateSessionCountOutputType = {
    participants: number
    messages: number
  }

  export type BlindDateSessionCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    participants?: boolean | BlindDateSessionCountOutputTypeCountParticipantsArgs
    messages?: boolean | BlindDateSessionCountOutputTypeCountMessagesArgs
  }

  // Custom InputTypes
  /**
   * BlindDateSessionCountOutputType without action
   */
  export type BlindDateSessionCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateSessionCountOutputType
     */
    select?: BlindDateSessionCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * BlindDateSessionCountOutputType without action
   */
  export type BlindDateSessionCountOutputTypeCountParticipantsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: BlindDateParticipantWhereInput
  }

  /**
   * BlindDateSessionCountOutputType without action
   */
  export type BlindDateSessionCountOutputTypeCountMessagesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: BlindDateMessageWhereInput
  }


  /**
   * Models
   */

  /**
   * Model BlindDateSession
   */

  export type AggregateBlindDateSession = {
    _count: BlindDateSessionCountAggregateOutputType | null
    _avg: BlindDateSessionAvgAggregateOutputType | null
    _sum: BlindDateSessionSumAggregateOutputType | null
    _min: BlindDateSessionMinAggregateOutputType | null
    _max: BlindDateSessionMaxAggregateOutputType | null
  }

  export type BlindDateSessionAvgAggregateOutputType = {
    compatibilityScore: number | null
  }

  export type BlindDateSessionSumAggregateOutputType = {
    compatibilityScore: number | null
  }

  export type BlindDateSessionMinAggregateOutputType = {
    id: string | null
    status: string | null
    compatibilityScore: number | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type BlindDateSessionMaxAggregateOutputType = {
    id: string | null
    status: string | null
    compatibilityScore: number | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type BlindDateSessionCountAggregateOutputType = {
    id: number
    status: number
    compatibilityScore: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type BlindDateSessionAvgAggregateInputType = {
    compatibilityScore?: true
  }

  export type BlindDateSessionSumAggregateInputType = {
    compatibilityScore?: true
  }

  export type BlindDateSessionMinAggregateInputType = {
    id?: true
    status?: true
    compatibilityScore?: true
    createdAt?: true
    updatedAt?: true
  }

  export type BlindDateSessionMaxAggregateInputType = {
    id?: true
    status?: true
    compatibilityScore?: true
    createdAt?: true
    updatedAt?: true
  }

  export type BlindDateSessionCountAggregateInputType = {
    id?: true
    status?: true
    compatibilityScore?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type BlindDateSessionAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which BlindDateSession to aggregate.
     */
    where?: BlindDateSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BlindDateSessions to fetch.
     */
    orderBy?: BlindDateSessionOrderByWithRelationInput | BlindDateSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: BlindDateSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BlindDateSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BlindDateSessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned BlindDateSessions
    **/
    _count?: true | BlindDateSessionCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: BlindDateSessionAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: BlindDateSessionSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: BlindDateSessionMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: BlindDateSessionMaxAggregateInputType
  }

  export type GetBlindDateSessionAggregateType<T extends BlindDateSessionAggregateArgs> = {
        [P in keyof T & keyof AggregateBlindDateSession]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateBlindDateSession[P]>
      : GetScalarType<T[P], AggregateBlindDateSession[P]>
  }




  export type BlindDateSessionGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: BlindDateSessionWhereInput
    orderBy?: BlindDateSessionOrderByWithAggregationInput | BlindDateSessionOrderByWithAggregationInput[]
    by: BlindDateSessionScalarFieldEnum[] | BlindDateSessionScalarFieldEnum
    having?: BlindDateSessionScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: BlindDateSessionCountAggregateInputType | true
    _avg?: BlindDateSessionAvgAggregateInputType
    _sum?: BlindDateSessionSumAggregateInputType
    _min?: BlindDateSessionMinAggregateInputType
    _max?: BlindDateSessionMaxAggregateInputType
  }

  export type BlindDateSessionGroupByOutputType = {
    id: string
    status: string
    compatibilityScore: number
    createdAt: Date
    updatedAt: Date
    _count: BlindDateSessionCountAggregateOutputType | null
    _avg: BlindDateSessionAvgAggregateOutputType | null
    _sum: BlindDateSessionSumAggregateOutputType | null
    _min: BlindDateSessionMinAggregateOutputType | null
    _max: BlindDateSessionMaxAggregateOutputType | null
  }

  type GetBlindDateSessionGroupByPayload<T extends BlindDateSessionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<BlindDateSessionGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof BlindDateSessionGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], BlindDateSessionGroupByOutputType[P]>
            : GetScalarType<T[P], BlindDateSessionGroupByOutputType[P]>
        }
      >
    >


  export type BlindDateSessionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    status?: boolean
    compatibilityScore?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    participants?: boolean | BlindDateSession$participantsArgs<ExtArgs>
    messages?: boolean | BlindDateSession$messagesArgs<ExtArgs>
    _count?: boolean | BlindDateSessionCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["blindDateSession"]>

  export type BlindDateSessionSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    status?: boolean
    compatibilityScore?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["blindDateSession"]>

  export type BlindDateSessionSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    status?: boolean
    compatibilityScore?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["blindDateSession"]>

  export type BlindDateSessionSelectScalar = {
    id?: boolean
    status?: boolean
    compatibilityScore?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type BlindDateSessionOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "status" | "compatibilityScore" | "createdAt" | "updatedAt", ExtArgs["result"]["blindDateSession"]>
  export type BlindDateSessionInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    participants?: boolean | BlindDateSession$participantsArgs<ExtArgs>
    messages?: boolean | BlindDateSession$messagesArgs<ExtArgs>
    _count?: boolean | BlindDateSessionCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type BlindDateSessionIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type BlindDateSessionIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $BlindDateSessionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "BlindDateSession"
    objects: {
      participants: Prisma.$BlindDateParticipantPayload<ExtArgs>[]
      messages: Prisma.$BlindDateMessagePayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      status: string
      compatibilityScore: number
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["blindDateSession"]>
    composites: {}
  }

  type BlindDateSessionGetPayload<S extends boolean | null | undefined | BlindDateSessionDefaultArgs> = $Result.GetResult<Prisma.$BlindDateSessionPayload, S>

  type BlindDateSessionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<BlindDateSessionFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: BlindDateSessionCountAggregateInputType | true
    }

  export interface BlindDateSessionDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['BlindDateSession'], meta: { name: 'BlindDateSession' } }
    /**
     * Find zero or one BlindDateSession that matches the filter.
     * @param {BlindDateSessionFindUniqueArgs} args - Arguments to find a BlindDateSession
     * @example
     * // Get one BlindDateSession
     * const blindDateSession = await prisma.blindDateSession.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends BlindDateSessionFindUniqueArgs>(args: SelectSubset<T, BlindDateSessionFindUniqueArgs<ExtArgs>>): Prisma__BlindDateSessionClient<$Result.GetResult<Prisma.$BlindDateSessionPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one BlindDateSession that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {BlindDateSessionFindUniqueOrThrowArgs} args - Arguments to find a BlindDateSession
     * @example
     * // Get one BlindDateSession
     * const blindDateSession = await prisma.blindDateSession.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends BlindDateSessionFindUniqueOrThrowArgs>(args: SelectSubset<T, BlindDateSessionFindUniqueOrThrowArgs<ExtArgs>>): Prisma__BlindDateSessionClient<$Result.GetResult<Prisma.$BlindDateSessionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first BlindDateSession that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateSessionFindFirstArgs} args - Arguments to find a BlindDateSession
     * @example
     * // Get one BlindDateSession
     * const blindDateSession = await prisma.blindDateSession.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends BlindDateSessionFindFirstArgs>(args?: SelectSubset<T, BlindDateSessionFindFirstArgs<ExtArgs>>): Prisma__BlindDateSessionClient<$Result.GetResult<Prisma.$BlindDateSessionPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first BlindDateSession that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateSessionFindFirstOrThrowArgs} args - Arguments to find a BlindDateSession
     * @example
     * // Get one BlindDateSession
     * const blindDateSession = await prisma.blindDateSession.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends BlindDateSessionFindFirstOrThrowArgs>(args?: SelectSubset<T, BlindDateSessionFindFirstOrThrowArgs<ExtArgs>>): Prisma__BlindDateSessionClient<$Result.GetResult<Prisma.$BlindDateSessionPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more BlindDateSessions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateSessionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all BlindDateSessions
     * const blindDateSessions = await prisma.blindDateSession.findMany()
     * 
     * // Get first 10 BlindDateSessions
     * const blindDateSessions = await prisma.blindDateSession.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const blindDateSessionWithIdOnly = await prisma.blindDateSession.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends BlindDateSessionFindManyArgs>(args?: SelectSubset<T, BlindDateSessionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BlindDateSessionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a BlindDateSession.
     * @param {BlindDateSessionCreateArgs} args - Arguments to create a BlindDateSession.
     * @example
     * // Create one BlindDateSession
     * const BlindDateSession = await prisma.blindDateSession.create({
     *   data: {
     *     // ... data to create a BlindDateSession
     *   }
     * })
     * 
     */
    create<T extends BlindDateSessionCreateArgs>(args: SelectSubset<T, BlindDateSessionCreateArgs<ExtArgs>>): Prisma__BlindDateSessionClient<$Result.GetResult<Prisma.$BlindDateSessionPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many BlindDateSessions.
     * @param {BlindDateSessionCreateManyArgs} args - Arguments to create many BlindDateSessions.
     * @example
     * // Create many BlindDateSessions
     * const blindDateSession = await prisma.blindDateSession.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends BlindDateSessionCreateManyArgs>(args?: SelectSubset<T, BlindDateSessionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many BlindDateSessions and returns the data saved in the database.
     * @param {BlindDateSessionCreateManyAndReturnArgs} args - Arguments to create many BlindDateSessions.
     * @example
     * // Create many BlindDateSessions
     * const blindDateSession = await prisma.blindDateSession.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many BlindDateSessions and only return the `id`
     * const blindDateSessionWithIdOnly = await prisma.blindDateSession.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends BlindDateSessionCreateManyAndReturnArgs>(args?: SelectSubset<T, BlindDateSessionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BlindDateSessionPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a BlindDateSession.
     * @param {BlindDateSessionDeleteArgs} args - Arguments to delete one BlindDateSession.
     * @example
     * // Delete one BlindDateSession
     * const BlindDateSession = await prisma.blindDateSession.delete({
     *   where: {
     *     // ... filter to delete one BlindDateSession
     *   }
     * })
     * 
     */
    delete<T extends BlindDateSessionDeleteArgs>(args: SelectSubset<T, BlindDateSessionDeleteArgs<ExtArgs>>): Prisma__BlindDateSessionClient<$Result.GetResult<Prisma.$BlindDateSessionPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one BlindDateSession.
     * @param {BlindDateSessionUpdateArgs} args - Arguments to update one BlindDateSession.
     * @example
     * // Update one BlindDateSession
     * const blindDateSession = await prisma.blindDateSession.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends BlindDateSessionUpdateArgs>(args: SelectSubset<T, BlindDateSessionUpdateArgs<ExtArgs>>): Prisma__BlindDateSessionClient<$Result.GetResult<Prisma.$BlindDateSessionPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more BlindDateSessions.
     * @param {BlindDateSessionDeleteManyArgs} args - Arguments to filter BlindDateSessions to delete.
     * @example
     * // Delete a few BlindDateSessions
     * const { count } = await prisma.blindDateSession.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends BlindDateSessionDeleteManyArgs>(args?: SelectSubset<T, BlindDateSessionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more BlindDateSessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateSessionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many BlindDateSessions
     * const blindDateSession = await prisma.blindDateSession.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends BlindDateSessionUpdateManyArgs>(args: SelectSubset<T, BlindDateSessionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more BlindDateSessions and returns the data updated in the database.
     * @param {BlindDateSessionUpdateManyAndReturnArgs} args - Arguments to update many BlindDateSessions.
     * @example
     * // Update many BlindDateSessions
     * const blindDateSession = await prisma.blindDateSession.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more BlindDateSessions and only return the `id`
     * const blindDateSessionWithIdOnly = await prisma.blindDateSession.updateManyAndReturn({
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
    updateManyAndReturn<T extends BlindDateSessionUpdateManyAndReturnArgs>(args: SelectSubset<T, BlindDateSessionUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BlindDateSessionPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one BlindDateSession.
     * @param {BlindDateSessionUpsertArgs} args - Arguments to update or create a BlindDateSession.
     * @example
     * // Update or create a BlindDateSession
     * const blindDateSession = await prisma.blindDateSession.upsert({
     *   create: {
     *     // ... data to create a BlindDateSession
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the BlindDateSession we want to update
     *   }
     * })
     */
    upsert<T extends BlindDateSessionUpsertArgs>(args: SelectSubset<T, BlindDateSessionUpsertArgs<ExtArgs>>): Prisma__BlindDateSessionClient<$Result.GetResult<Prisma.$BlindDateSessionPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of BlindDateSessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateSessionCountArgs} args - Arguments to filter BlindDateSessions to count.
     * @example
     * // Count the number of BlindDateSessions
     * const count = await prisma.blindDateSession.count({
     *   where: {
     *     // ... the filter for the BlindDateSessions we want to count
     *   }
     * })
    **/
    count<T extends BlindDateSessionCountArgs>(
      args?: Subset<T, BlindDateSessionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], BlindDateSessionCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a BlindDateSession.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateSessionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends BlindDateSessionAggregateArgs>(args: Subset<T, BlindDateSessionAggregateArgs>): Prisma.PrismaPromise<GetBlindDateSessionAggregateType<T>>

    /**
     * Group by BlindDateSession.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateSessionGroupByArgs} args - Group by arguments.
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
      T extends BlindDateSessionGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: BlindDateSessionGroupByArgs['orderBy'] }
        : { orderBy?: BlindDateSessionGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, BlindDateSessionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetBlindDateSessionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the BlindDateSession model
   */
  readonly fields: BlindDateSessionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for BlindDateSession.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__BlindDateSessionClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    participants<T extends BlindDateSession$participantsArgs<ExtArgs> = {}>(args?: Subset<T, BlindDateSession$participantsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BlindDateParticipantPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    messages<T extends BlindDateSession$messagesArgs<ExtArgs> = {}>(args?: Subset<T, BlindDateSession$messagesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BlindDateMessagePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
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
   * Fields of the BlindDateSession model
   */
  interface BlindDateSessionFieldRefs {
    readonly id: FieldRef<"BlindDateSession", 'String'>
    readonly status: FieldRef<"BlindDateSession", 'String'>
    readonly compatibilityScore: FieldRef<"BlindDateSession", 'Float'>
    readonly createdAt: FieldRef<"BlindDateSession", 'DateTime'>
    readonly updatedAt: FieldRef<"BlindDateSession", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * BlindDateSession findUnique
   */
  export type BlindDateSessionFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateSession
     */
    select?: BlindDateSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateSession
     */
    omit?: BlindDateSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateSessionInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateSession to fetch.
     */
    where: BlindDateSessionWhereUniqueInput
  }

  /**
   * BlindDateSession findUniqueOrThrow
   */
  export type BlindDateSessionFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateSession
     */
    select?: BlindDateSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateSession
     */
    omit?: BlindDateSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateSessionInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateSession to fetch.
     */
    where: BlindDateSessionWhereUniqueInput
  }

  /**
   * BlindDateSession findFirst
   */
  export type BlindDateSessionFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateSession
     */
    select?: BlindDateSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateSession
     */
    omit?: BlindDateSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateSessionInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateSession to fetch.
     */
    where?: BlindDateSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BlindDateSessions to fetch.
     */
    orderBy?: BlindDateSessionOrderByWithRelationInput | BlindDateSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for BlindDateSessions.
     */
    cursor?: BlindDateSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BlindDateSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BlindDateSessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of BlindDateSessions.
     */
    distinct?: BlindDateSessionScalarFieldEnum | BlindDateSessionScalarFieldEnum[]
  }

  /**
   * BlindDateSession findFirstOrThrow
   */
  export type BlindDateSessionFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateSession
     */
    select?: BlindDateSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateSession
     */
    omit?: BlindDateSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateSessionInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateSession to fetch.
     */
    where?: BlindDateSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BlindDateSessions to fetch.
     */
    orderBy?: BlindDateSessionOrderByWithRelationInput | BlindDateSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for BlindDateSessions.
     */
    cursor?: BlindDateSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BlindDateSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BlindDateSessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of BlindDateSessions.
     */
    distinct?: BlindDateSessionScalarFieldEnum | BlindDateSessionScalarFieldEnum[]
  }

  /**
   * BlindDateSession findMany
   */
  export type BlindDateSessionFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateSession
     */
    select?: BlindDateSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateSession
     */
    omit?: BlindDateSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateSessionInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateSessions to fetch.
     */
    where?: BlindDateSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BlindDateSessions to fetch.
     */
    orderBy?: BlindDateSessionOrderByWithRelationInput | BlindDateSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing BlindDateSessions.
     */
    cursor?: BlindDateSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BlindDateSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BlindDateSessions.
     */
    skip?: number
    distinct?: BlindDateSessionScalarFieldEnum | BlindDateSessionScalarFieldEnum[]
  }

  /**
   * BlindDateSession create
   */
  export type BlindDateSessionCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateSession
     */
    select?: BlindDateSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateSession
     */
    omit?: BlindDateSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateSessionInclude<ExtArgs> | null
    /**
     * The data needed to create a BlindDateSession.
     */
    data: XOR<BlindDateSessionCreateInput, BlindDateSessionUncheckedCreateInput>
  }

  /**
   * BlindDateSession createMany
   */
  export type BlindDateSessionCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many BlindDateSessions.
     */
    data: BlindDateSessionCreateManyInput | BlindDateSessionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * BlindDateSession createManyAndReturn
   */
  export type BlindDateSessionCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateSession
     */
    select?: BlindDateSessionSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateSession
     */
    omit?: BlindDateSessionOmit<ExtArgs> | null
    /**
     * The data used to create many BlindDateSessions.
     */
    data: BlindDateSessionCreateManyInput | BlindDateSessionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * BlindDateSession update
   */
  export type BlindDateSessionUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateSession
     */
    select?: BlindDateSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateSession
     */
    omit?: BlindDateSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateSessionInclude<ExtArgs> | null
    /**
     * The data needed to update a BlindDateSession.
     */
    data: XOR<BlindDateSessionUpdateInput, BlindDateSessionUncheckedUpdateInput>
    /**
     * Choose, which BlindDateSession to update.
     */
    where: BlindDateSessionWhereUniqueInput
  }

  /**
   * BlindDateSession updateMany
   */
  export type BlindDateSessionUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update BlindDateSessions.
     */
    data: XOR<BlindDateSessionUpdateManyMutationInput, BlindDateSessionUncheckedUpdateManyInput>
    /**
     * Filter which BlindDateSessions to update
     */
    where?: BlindDateSessionWhereInput
    /**
     * Limit how many BlindDateSessions to update.
     */
    limit?: number
  }

  /**
   * BlindDateSession updateManyAndReturn
   */
  export type BlindDateSessionUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateSession
     */
    select?: BlindDateSessionSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateSession
     */
    omit?: BlindDateSessionOmit<ExtArgs> | null
    /**
     * The data used to update BlindDateSessions.
     */
    data: XOR<BlindDateSessionUpdateManyMutationInput, BlindDateSessionUncheckedUpdateManyInput>
    /**
     * Filter which BlindDateSessions to update
     */
    where?: BlindDateSessionWhereInput
    /**
     * Limit how many BlindDateSessions to update.
     */
    limit?: number
  }

  /**
   * BlindDateSession upsert
   */
  export type BlindDateSessionUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateSession
     */
    select?: BlindDateSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateSession
     */
    omit?: BlindDateSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateSessionInclude<ExtArgs> | null
    /**
     * The filter to search for the BlindDateSession to update in case it exists.
     */
    where: BlindDateSessionWhereUniqueInput
    /**
     * In case the BlindDateSession found by the `where` argument doesn't exist, create a new BlindDateSession with this data.
     */
    create: XOR<BlindDateSessionCreateInput, BlindDateSessionUncheckedCreateInput>
    /**
     * In case the BlindDateSession was found with the provided `where` argument, update it with this data.
     */
    update: XOR<BlindDateSessionUpdateInput, BlindDateSessionUncheckedUpdateInput>
  }

  /**
   * BlindDateSession delete
   */
  export type BlindDateSessionDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateSession
     */
    select?: BlindDateSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateSession
     */
    omit?: BlindDateSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateSessionInclude<ExtArgs> | null
    /**
     * Filter which BlindDateSession to delete.
     */
    where: BlindDateSessionWhereUniqueInput
  }

  /**
   * BlindDateSession deleteMany
   */
  export type BlindDateSessionDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which BlindDateSessions to delete
     */
    where?: BlindDateSessionWhereInput
    /**
     * Limit how many BlindDateSessions to delete.
     */
    limit?: number
  }

  /**
   * BlindDateSession.participants
   */
  export type BlindDateSession$participantsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateParticipant
     */
    select?: BlindDateParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateParticipant
     */
    omit?: BlindDateParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateParticipantInclude<ExtArgs> | null
    where?: BlindDateParticipantWhereInput
    orderBy?: BlindDateParticipantOrderByWithRelationInput | BlindDateParticipantOrderByWithRelationInput[]
    cursor?: BlindDateParticipantWhereUniqueInput
    take?: number
    skip?: number
    distinct?: BlindDateParticipantScalarFieldEnum | BlindDateParticipantScalarFieldEnum[]
  }

  /**
   * BlindDateSession.messages
   */
  export type BlindDateSession$messagesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateMessage
     */
    select?: BlindDateMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateMessage
     */
    omit?: BlindDateMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateMessageInclude<ExtArgs> | null
    where?: BlindDateMessageWhereInput
    orderBy?: BlindDateMessageOrderByWithRelationInput | BlindDateMessageOrderByWithRelationInput[]
    cursor?: BlindDateMessageWhereUniqueInput
    take?: number
    skip?: number
    distinct?: BlindDateMessageScalarFieldEnum | BlindDateMessageScalarFieldEnum[]
  }

  /**
   * BlindDateSession without action
   */
  export type BlindDateSessionDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateSession
     */
    select?: BlindDateSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateSession
     */
    omit?: BlindDateSessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateSessionInclude<ExtArgs> | null
  }


  /**
   * Model BlindDateParticipant
   */

  export type AggregateBlindDateParticipant = {
    _count: BlindDateParticipantCountAggregateOutputType | null
    _min: BlindDateParticipantMinAggregateOutputType | null
    _max: BlindDateParticipantMaxAggregateOutputType | null
  }

  export type BlindDateParticipantMinAggregateOutputType = {
    sessionId: string | null
    userId: string | null
    revealed: boolean | null
    joinedAt: Date | null
  }

  export type BlindDateParticipantMaxAggregateOutputType = {
    sessionId: string | null
    userId: string | null
    revealed: boolean | null
    joinedAt: Date | null
  }

  export type BlindDateParticipantCountAggregateOutputType = {
    sessionId: number
    userId: number
    revealed: number
    joinedAt: number
    _all: number
  }


  export type BlindDateParticipantMinAggregateInputType = {
    sessionId?: true
    userId?: true
    revealed?: true
    joinedAt?: true
  }

  export type BlindDateParticipantMaxAggregateInputType = {
    sessionId?: true
    userId?: true
    revealed?: true
    joinedAt?: true
  }

  export type BlindDateParticipantCountAggregateInputType = {
    sessionId?: true
    userId?: true
    revealed?: true
    joinedAt?: true
    _all?: true
  }

  export type BlindDateParticipantAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which BlindDateParticipant to aggregate.
     */
    where?: BlindDateParticipantWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BlindDateParticipants to fetch.
     */
    orderBy?: BlindDateParticipantOrderByWithRelationInput | BlindDateParticipantOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: BlindDateParticipantWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BlindDateParticipants from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BlindDateParticipants.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned BlindDateParticipants
    **/
    _count?: true | BlindDateParticipantCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: BlindDateParticipantMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: BlindDateParticipantMaxAggregateInputType
  }

  export type GetBlindDateParticipantAggregateType<T extends BlindDateParticipantAggregateArgs> = {
        [P in keyof T & keyof AggregateBlindDateParticipant]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateBlindDateParticipant[P]>
      : GetScalarType<T[P], AggregateBlindDateParticipant[P]>
  }




  export type BlindDateParticipantGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: BlindDateParticipantWhereInput
    orderBy?: BlindDateParticipantOrderByWithAggregationInput | BlindDateParticipantOrderByWithAggregationInput[]
    by: BlindDateParticipantScalarFieldEnum[] | BlindDateParticipantScalarFieldEnum
    having?: BlindDateParticipantScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: BlindDateParticipantCountAggregateInputType | true
    _min?: BlindDateParticipantMinAggregateInputType
    _max?: BlindDateParticipantMaxAggregateInputType
  }

  export type BlindDateParticipantGroupByOutputType = {
    sessionId: string
    userId: string
    revealed: boolean
    joinedAt: Date
    _count: BlindDateParticipantCountAggregateOutputType | null
    _min: BlindDateParticipantMinAggregateOutputType | null
    _max: BlindDateParticipantMaxAggregateOutputType | null
  }

  type GetBlindDateParticipantGroupByPayload<T extends BlindDateParticipantGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<BlindDateParticipantGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof BlindDateParticipantGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], BlindDateParticipantGroupByOutputType[P]>
            : GetScalarType<T[P], BlindDateParticipantGroupByOutputType[P]>
        }
      >
    >


  export type BlindDateParticipantSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    sessionId?: boolean
    userId?: boolean
    revealed?: boolean
    joinedAt?: boolean
    session?: boolean | BlindDateSessionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["blindDateParticipant"]>

  export type BlindDateParticipantSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    sessionId?: boolean
    userId?: boolean
    revealed?: boolean
    joinedAt?: boolean
    session?: boolean | BlindDateSessionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["blindDateParticipant"]>

  export type BlindDateParticipantSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    sessionId?: boolean
    userId?: boolean
    revealed?: boolean
    joinedAt?: boolean
    session?: boolean | BlindDateSessionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["blindDateParticipant"]>

  export type BlindDateParticipantSelectScalar = {
    sessionId?: boolean
    userId?: boolean
    revealed?: boolean
    joinedAt?: boolean
  }

  export type BlindDateParticipantOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"sessionId" | "userId" | "revealed" | "joinedAt", ExtArgs["result"]["blindDateParticipant"]>
  export type BlindDateParticipantInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    session?: boolean | BlindDateSessionDefaultArgs<ExtArgs>
  }
  export type BlindDateParticipantIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    session?: boolean | BlindDateSessionDefaultArgs<ExtArgs>
  }
  export type BlindDateParticipantIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    session?: boolean | BlindDateSessionDefaultArgs<ExtArgs>
  }

  export type $BlindDateParticipantPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "BlindDateParticipant"
    objects: {
      session: Prisma.$BlindDateSessionPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      sessionId: string
      userId: string
      revealed: boolean
      joinedAt: Date
    }, ExtArgs["result"]["blindDateParticipant"]>
    composites: {}
  }

  type BlindDateParticipantGetPayload<S extends boolean | null | undefined | BlindDateParticipantDefaultArgs> = $Result.GetResult<Prisma.$BlindDateParticipantPayload, S>

  type BlindDateParticipantCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<BlindDateParticipantFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: BlindDateParticipantCountAggregateInputType | true
    }

  export interface BlindDateParticipantDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['BlindDateParticipant'], meta: { name: 'BlindDateParticipant' } }
    /**
     * Find zero or one BlindDateParticipant that matches the filter.
     * @param {BlindDateParticipantFindUniqueArgs} args - Arguments to find a BlindDateParticipant
     * @example
     * // Get one BlindDateParticipant
     * const blindDateParticipant = await prisma.blindDateParticipant.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends BlindDateParticipantFindUniqueArgs>(args: SelectSubset<T, BlindDateParticipantFindUniqueArgs<ExtArgs>>): Prisma__BlindDateParticipantClient<$Result.GetResult<Prisma.$BlindDateParticipantPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one BlindDateParticipant that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {BlindDateParticipantFindUniqueOrThrowArgs} args - Arguments to find a BlindDateParticipant
     * @example
     * // Get one BlindDateParticipant
     * const blindDateParticipant = await prisma.blindDateParticipant.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends BlindDateParticipantFindUniqueOrThrowArgs>(args: SelectSubset<T, BlindDateParticipantFindUniqueOrThrowArgs<ExtArgs>>): Prisma__BlindDateParticipantClient<$Result.GetResult<Prisma.$BlindDateParticipantPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first BlindDateParticipant that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateParticipantFindFirstArgs} args - Arguments to find a BlindDateParticipant
     * @example
     * // Get one BlindDateParticipant
     * const blindDateParticipant = await prisma.blindDateParticipant.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends BlindDateParticipantFindFirstArgs>(args?: SelectSubset<T, BlindDateParticipantFindFirstArgs<ExtArgs>>): Prisma__BlindDateParticipantClient<$Result.GetResult<Prisma.$BlindDateParticipantPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first BlindDateParticipant that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateParticipantFindFirstOrThrowArgs} args - Arguments to find a BlindDateParticipant
     * @example
     * // Get one BlindDateParticipant
     * const blindDateParticipant = await prisma.blindDateParticipant.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends BlindDateParticipantFindFirstOrThrowArgs>(args?: SelectSubset<T, BlindDateParticipantFindFirstOrThrowArgs<ExtArgs>>): Prisma__BlindDateParticipantClient<$Result.GetResult<Prisma.$BlindDateParticipantPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more BlindDateParticipants that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateParticipantFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all BlindDateParticipants
     * const blindDateParticipants = await prisma.blindDateParticipant.findMany()
     * 
     * // Get first 10 BlindDateParticipants
     * const blindDateParticipants = await prisma.blindDateParticipant.findMany({ take: 10 })
     * 
     * // Only select the `sessionId`
     * const blindDateParticipantWithSessionIdOnly = await prisma.blindDateParticipant.findMany({ select: { sessionId: true } })
     * 
     */
    findMany<T extends BlindDateParticipantFindManyArgs>(args?: SelectSubset<T, BlindDateParticipantFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BlindDateParticipantPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a BlindDateParticipant.
     * @param {BlindDateParticipantCreateArgs} args - Arguments to create a BlindDateParticipant.
     * @example
     * // Create one BlindDateParticipant
     * const BlindDateParticipant = await prisma.blindDateParticipant.create({
     *   data: {
     *     // ... data to create a BlindDateParticipant
     *   }
     * })
     * 
     */
    create<T extends BlindDateParticipantCreateArgs>(args: SelectSubset<T, BlindDateParticipantCreateArgs<ExtArgs>>): Prisma__BlindDateParticipantClient<$Result.GetResult<Prisma.$BlindDateParticipantPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many BlindDateParticipants.
     * @param {BlindDateParticipantCreateManyArgs} args - Arguments to create many BlindDateParticipants.
     * @example
     * // Create many BlindDateParticipants
     * const blindDateParticipant = await prisma.blindDateParticipant.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends BlindDateParticipantCreateManyArgs>(args?: SelectSubset<T, BlindDateParticipantCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many BlindDateParticipants and returns the data saved in the database.
     * @param {BlindDateParticipantCreateManyAndReturnArgs} args - Arguments to create many BlindDateParticipants.
     * @example
     * // Create many BlindDateParticipants
     * const blindDateParticipant = await prisma.blindDateParticipant.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many BlindDateParticipants and only return the `sessionId`
     * const blindDateParticipantWithSessionIdOnly = await prisma.blindDateParticipant.createManyAndReturn({
     *   select: { sessionId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends BlindDateParticipantCreateManyAndReturnArgs>(args?: SelectSubset<T, BlindDateParticipantCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BlindDateParticipantPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a BlindDateParticipant.
     * @param {BlindDateParticipantDeleteArgs} args - Arguments to delete one BlindDateParticipant.
     * @example
     * // Delete one BlindDateParticipant
     * const BlindDateParticipant = await prisma.blindDateParticipant.delete({
     *   where: {
     *     // ... filter to delete one BlindDateParticipant
     *   }
     * })
     * 
     */
    delete<T extends BlindDateParticipantDeleteArgs>(args: SelectSubset<T, BlindDateParticipantDeleteArgs<ExtArgs>>): Prisma__BlindDateParticipantClient<$Result.GetResult<Prisma.$BlindDateParticipantPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one BlindDateParticipant.
     * @param {BlindDateParticipantUpdateArgs} args - Arguments to update one BlindDateParticipant.
     * @example
     * // Update one BlindDateParticipant
     * const blindDateParticipant = await prisma.blindDateParticipant.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends BlindDateParticipantUpdateArgs>(args: SelectSubset<T, BlindDateParticipantUpdateArgs<ExtArgs>>): Prisma__BlindDateParticipantClient<$Result.GetResult<Prisma.$BlindDateParticipantPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more BlindDateParticipants.
     * @param {BlindDateParticipantDeleteManyArgs} args - Arguments to filter BlindDateParticipants to delete.
     * @example
     * // Delete a few BlindDateParticipants
     * const { count } = await prisma.blindDateParticipant.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends BlindDateParticipantDeleteManyArgs>(args?: SelectSubset<T, BlindDateParticipantDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more BlindDateParticipants.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateParticipantUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many BlindDateParticipants
     * const blindDateParticipant = await prisma.blindDateParticipant.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends BlindDateParticipantUpdateManyArgs>(args: SelectSubset<T, BlindDateParticipantUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more BlindDateParticipants and returns the data updated in the database.
     * @param {BlindDateParticipantUpdateManyAndReturnArgs} args - Arguments to update many BlindDateParticipants.
     * @example
     * // Update many BlindDateParticipants
     * const blindDateParticipant = await prisma.blindDateParticipant.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more BlindDateParticipants and only return the `sessionId`
     * const blindDateParticipantWithSessionIdOnly = await prisma.blindDateParticipant.updateManyAndReturn({
     *   select: { sessionId: true },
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
    updateManyAndReturn<T extends BlindDateParticipantUpdateManyAndReturnArgs>(args: SelectSubset<T, BlindDateParticipantUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BlindDateParticipantPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one BlindDateParticipant.
     * @param {BlindDateParticipantUpsertArgs} args - Arguments to update or create a BlindDateParticipant.
     * @example
     * // Update or create a BlindDateParticipant
     * const blindDateParticipant = await prisma.blindDateParticipant.upsert({
     *   create: {
     *     // ... data to create a BlindDateParticipant
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the BlindDateParticipant we want to update
     *   }
     * })
     */
    upsert<T extends BlindDateParticipantUpsertArgs>(args: SelectSubset<T, BlindDateParticipantUpsertArgs<ExtArgs>>): Prisma__BlindDateParticipantClient<$Result.GetResult<Prisma.$BlindDateParticipantPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of BlindDateParticipants.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateParticipantCountArgs} args - Arguments to filter BlindDateParticipants to count.
     * @example
     * // Count the number of BlindDateParticipants
     * const count = await prisma.blindDateParticipant.count({
     *   where: {
     *     // ... the filter for the BlindDateParticipants we want to count
     *   }
     * })
    **/
    count<T extends BlindDateParticipantCountArgs>(
      args?: Subset<T, BlindDateParticipantCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], BlindDateParticipantCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a BlindDateParticipant.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateParticipantAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends BlindDateParticipantAggregateArgs>(args: Subset<T, BlindDateParticipantAggregateArgs>): Prisma.PrismaPromise<GetBlindDateParticipantAggregateType<T>>

    /**
     * Group by BlindDateParticipant.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateParticipantGroupByArgs} args - Group by arguments.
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
      T extends BlindDateParticipantGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: BlindDateParticipantGroupByArgs['orderBy'] }
        : { orderBy?: BlindDateParticipantGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, BlindDateParticipantGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetBlindDateParticipantGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the BlindDateParticipant model
   */
  readonly fields: BlindDateParticipantFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for BlindDateParticipant.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__BlindDateParticipantClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    session<T extends BlindDateSessionDefaultArgs<ExtArgs> = {}>(args?: Subset<T, BlindDateSessionDefaultArgs<ExtArgs>>): Prisma__BlindDateSessionClient<$Result.GetResult<Prisma.$BlindDateSessionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the BlindDateParticipant model
   */
  interface BlindDateParticipantFieldRefs {
    readonly sessionId: FieldRef<"BlindDateParticipant", 'String'>
    readonly userId: FieldRef<"BlindDateParticipant", 'String'>
    readonly revealed: FieldRef<"BlindDateParticipant", 'Boolean'>
    readonly joinedAt: FieldRef<"BlindDateParticipant", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * BlindDateParticipant findUnique
   */
  export type BlindDateParticipantFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateParticipant
     */
    select?: BlindDateParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateParticipant
     */
    omit?: BlindDateParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateParticipantInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateParticipant to fetch.
     */
    where: BlindDateParticipantWhereUniqueInput
  }

  /**
   * BlindDateParticipant findUniqueOrThrow
   */
  export type BlindDateParticipantFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateParticipant
     */
    select?: BlindDateParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateParticipant
     */
    omit?: BlindDateParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateParticipantInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateParticipant to fetch.
     */
    where: BlindDateParticipantWhereUniqueInput
  }

  /**
   * BlindDateParticipant findFirst
   */
  export type BlindDateParticipantFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateParticipant
     */
    select?: BlindDateParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateParticipant
     */
    omit?: BlindDateParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateParticipantInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateParticipant to fetch.
     */
    where?: BlindDateParticipantWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BlindDateParticipants to fetch.
     */
    orderBy?: BlindDateParticipantOrderByWithRelationInput | BlindDateParticipantOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for BlindDateParticipants.
     */
    cursor?: BlindDateParticipantWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BlindDateParticipants from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BlindDateParticipants.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of BlindDateParticipants.
     */
    distinct?: BlindDateParticipantScalarFieldEnum | BlindDateParticipantScalarFieldEnum[]
  }

  /**
   * BlindDateParticipant findFirstOrThrow
   */
  export type BlindDateParticipantFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateParticipant
     */
    select?: BlindDateParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateParticipant
     */
    omit?: BlindDateParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateParticipantInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateParticipant to fetch.
     */
    where?: BlindDateParticipantWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BlindDateParticipants to fetch.
     */
    orderBy?: BlindDateParticipantOrderByWithRelationInput | BlindDateParticipantOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for BlindDateParticipants.
     */
    cursor?: BlindDateParticipantWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BlindDateParticipants from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BlindDateParticipants.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of BlindDateParticipants.
     */
    distinct?: BlindDateParticipantScalarFieldEnum | BlindDateParticipantScalarFieldEnum[]
  }

  /**
   * BlindDateParticipant findMany
   */
  export type BlindDateParticipantFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateParticipant
     */
    select?: BlindDateParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateParticipant
     */
    omit?: BlindDateParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateParticipantInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateParticipants to fetch.
     */
    where?: BlindDateParticipantWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BlindDateParticipants to fetch.
     */
    orderBy?: BlindDateParticipantOrderByWithRelationInput | BlindDateParticipantOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing BlindDateParticipants.
     */
    cursor?: BlindDateParticipantWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BlindDateParticipants from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BlindDateParticipants.
     */
    skip?: number
    distinct?: BlindDateParticipantScalarFieldEnum | BlindDateParticipantScalarFieldEnum[]
  }

  /**
   * BlindDateParticipant create
   */
  export type BlindDateParticipantCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateParticipant
     */
    select?: BlindDateParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateParticipant
     */
    omit?: BlindDateParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateParticipantInclude<ExtArgs> | null
    /**
     * The data needed to create a BlindDateParticipant.
     */
    data: XOR<BlindDateParticipantCreateInput, BlindDateParticipantUncheckedCreateInput>
  }

  /**
   * BlindDateParticipant createMany
   */
  export type BlindDateParticipantCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many BlindDateParticipants.
     */
    data: BlindDateParticipantCreateManyInput | BlindDateParticipantCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * BlindDateParticipant createManyAndReturn
   */
  export type BlindDateParticipantCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateParticipant
     */
    select?: BlindDateParticipantSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateParticipant
     */
    omit?: BlindDateParticipantOmit<ExtArgs> | null
    /**
     * The data used to create many BlindDateParticipants.
     */
    data: BlindDateParticipantCreateManyInput | BlindDateParticipantCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateParticipantIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * BlindDateParticipant update
   */
  export type BlindDateParticipantUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateParticipant
     */
    select?: BlindDateParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateParticipant
     */
    omit?: BlindDateParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateParticipantInclude<ExtArgs> | null
    /**
     * The data needed to update a BlindDateParticipant.
     */
    data: XOR<BlindDateParticipantUpdateInput, BlindDateParticipantUncheckedUpdateInput>
    /**
     * Choose, which BlindDateParticipant to update.
     */
    where: BlindDateParticipantWhereUniqueInput
  }

  /**
   * BlindDateParticipant updateMany
   */
  export type BlindDateParticipantUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update BlindDateParticipants.
     */
    data: XOR<BlindDateParticipantUpdateManyMutationInput, BlindDateParticipantUncheckedUpdateManyInput>
    /**
     * Filter which BlindDateParticipants to update
     */
    where?: BlindDateParticipantWhereInput
    /**
     * Limit how many BlindDateParticipants to update.
     */
    limit?: number
  }

  /**
   * BlindDateParticipant updateManyAndReturn
   */
  export type BlindDateParticipantUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateParticipant
     */
    select?: BlindDateParticipantSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateParticipant
     */
    omit?: BlindDateParticipantOmit<ExtArgs> | null
    /**
     * The data used to update BlindDateParticipants.
     */
    data: XOR<BlindDateParticipantUpdateManyMutationInput, BlindDateParticipantUncheckedUpdateManyInput>
    /**
     * Filter which BlindDateParticipants to update
     */
    where?: BlindDateParticipantWhereInput
    /**
     * Limit how many BlindDateParticipants to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateParticipantIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * BlindDateParticipant upsert
   */
  export type BlindDateParticipantUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateParticipant
     */
    select?: BlindDateParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateParticipant
     */
    omit?: BlindDateParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateParticipantInclude<ExtArgs> | null
    /**
     * The filter to search for the BlindDateParticipant to update in case it exists.
     */
    where: BlindDateParticipantWhereUniqueInput
    /**
     * In case the BlindDateParticipant found by the `where` argument doesn't exist, create a new BlindDateParticipant with this data.
     */
    create: XOR<BlindDateParticipantCreateInput, BlindDateParticipantUncheckedCreateInput>
    /**
     * In case the BlindDateParticipant was found with the provided `where` argument, update it with this data.
     */
    update: XOR<BlindDateParticipantUpdateInput, BlindDateParticipantUncheckedUpdateInput>
  }

  /**
   * BlindDateParticipant delete
   */
  export type BlindDateParticipantDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateParticipant
     */
    select?: BlindDateParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateParticipant
     */
    omit?: BlindDateParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateParticipantInclude<ExtArgs> | null
    /**
     * Filter which BlindDateParticipant to delete.
     */
    where: BlindDateParticipantWhereUniqueInput
  }

  /**
   * BlindDateParticipant deleteMany
   */
  export type BlindDateParticipantDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which BlindDateParticipants to delete
     */
    where?: BlindDateParticipantWhereInput
    /**
     * Limit how many BlindDateParticipants to delete.
     */
    limit?: number
  }

  /**
   * BlindDateParticipant without action
   */
  export type BlindDateParticipantDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateParticipant
     */
    select?: BlindDateParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateParticipant
     */
    omit?: BlindDateParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateParticipantInclude<ExtArgs> | null
  }


  /**
   * Model BlindDateMessage
   */

  export type AggregateBlindDateMessage = {
    _count: BlindDateMessageCountAggregateOutputType | null
    _min: BlindDateMessageMinAggregateOutputType | null
    _max: BlindDateMessageMaxAggregateOutputType | null
  }

  export type BlindDateMessageMinAggregateOutputType = {
    id: string | null
    sessionId: string | null
    senderId: string | null
    body: string | null
    createdAt: Date | null
  }

  export type BlindDateMessageMaxAggregateOutputType = {
    id: string | null
    sessionId: string | null
    senderId: string | null
    body: string | null
    createdAt: Date | null
  }

  export type BlindDateMessageCountAggregateOutputType = {
    id: number
    sessionId: number
    senderId: number
    body: number
    createdAt: number
    _all: number
  }


  export type BlindDateMessageMinAggregateInputType = {
    id?: true
    sessionId?: true
    senderId?: true
    body?: true
    createdAt?: true
  }

  export type BlindDateMessageMaxAggregateInputType = {
    id?: true
    sessionId?: true
    senderId?: true
    body?: true
    createdAt?: true
  }

  export type BlindDateMessageCountAggregateInputType = {
    id?: true
    sessionId?: true
    senderId?: true
    body?: true
    createdAt?: true
    _all?: true
  }

  export type BlindDateMessageAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which BlindDateMessage to aggregate.
     */
    where?: BlindDateMessageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BlindDateMessages to fetch.
     */
    orderBy?: BlindDateMessageOrderByWithRelationInput | BlindDateMessageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: BlindDateMessageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BlindDateMessages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BlindDateMessages.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned BlindDateMessages
    **/
    _count?: true | BlindDateMessageCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: BlindDateMessageMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: BlindDateMessageMaxAggregateInputType
  }

  export type GetBlindDateMessageAggregateType<T extends BlindDateMessageAggregateArgs> = {
        [P in keyof T & keyof AggregateBlindDateMessage]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateBlindDateMessage[P]>
      : GetScalarType<T[P], AggregateBlindDateMessage[P]>
  }




  export type BlindDateMessageGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: BlindDateMessageWhereInput
    orderBy?: BlindDateMessageOrderByWithAggregationInput | BlindDateMessageOrderByWithAggregationInput[]
    by: BlindDateMessageScalarFieldEnum[] | BlindDateMessageScalarFieldEnum
    having?: BlindDateMessageScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: BlindDateMessageCountAggregateInputType | true
    _min?: BlindDateMessageMinAggregateInputType
    _max?: BlindDateMessageMaxAggregateInputType
  }

  export type BlindDateMessageGroupByOutputType = {
    id: string
    sessionId: string
    senderId: string
    body: string
    createdAt: Date
    _count: BlindDateMessageCountAggregateOutputType | null
    _min: BlindDateMessageMinAggregateOutputType | null
    _max: BlindDateMessageMaxAggregateOutputType | null
  }

  type GetBlindDateMessageGroupByPayload<T extends BlindDateMessageGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<BlindDateMessageGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof BlindDateMessageGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], BlindDateMessageGroupByOutputType[P]>
            : GetScalarType<T[P], BlindDateMessageGroupByOutputType[P]>
        }
      >
    >


  export type BlindDateMessageSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    sessionId?: boolean
    senderId?: boolean
    body?: boolean
    createdAt?: boolean
    session?: boolean | BlindDateSessionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["blindDateMessage"]>

  export type BlindDateMessageSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    sessionId?: boolean
    senderId?: boolean
    body?: boolean
    createdAt?: boolean
    session?: boolean | BlindDateSessionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["blindDateMessage"]>

  export type BlindDateMessageSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    sessionId?: boolean
    senderId?: boolean
    body?: boolean
    createdAt?: boolean
    session?: boolean | BlindDateSessionDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["blindDateMessage"]>

  export type BlindDateMessageSelectScalar = {
    id?: boolean
    sessionId?: boolean
    senderId?: boolean
    body?: boolean
    createdAt?: boolean
  }

  export type BlindDateMessageOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "sessionId" | "senderId" | "body" | "createdAt", ExtArgs["result"]["blindDateMessage"]>
  export type BlindDateMessageInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    session?: boolean | BlindDateSessionDefaultArgs<ExtArgs>
  }
  export type BlindDateMessageIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    session?: boolean | BlindDateSessionDefaultArgs<ExtArgs>
  }
  export type BlindDateMessageIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    session?: boolean | BlindDateSessionDefaultArgs<ExtArgs>
  }

  export type $BlindDateMessagePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "BlindDateMessage"
    objects: {
      session: Prisma.$BlindDateSessionPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      sessionId: string
      senderId: string
      body: string
      createdAt: Date
    }, ExtArgs["result"]["blindDateMessage"]>
    composites: {}
  }

  type BlindDateMessageGetPayload<S extends boolean | null | undefined | BlindDateMessageDefaultArgs> = $Result.GetResult<Prisma.$BlindDateMessagePayload, S>

  type BlindDateMessageCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<BlindDateMessageFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: BlindDateMessageCountAggregateInputType | true
    }

  export interface BlindDateMessageDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['BlindDateMessage'], meta: { name: 'BlindDateMessage' } }
    /**
     * Find zero or one BlindDateMessage that matches the filter.
     * @param {BlindDateMessageFindUniqueArgs} args - Arguments to find a BlindDateMessage
     * @example
     * // Get one BlindDateMessage
     * const blindDateMessage = await prisma.blindDateMessage.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends BlindDateMessageFindUniqueArgs>(args: SelectSubset<T, BlindDateMessageFindUniqueArgs<ExtArgs>>): Prisma__BlindDateMessageClient<$Result.GetResult<Prisma.$BlindDateMessagePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one BlindDateMessage that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {BlindDateMessageFindUniqueOrThrowArgs} args - Arguments to find a BlindDateMessage
     * @example
     * // Get one BlindDateMessage
     * const blindDateMessage = await prisma.blindDateMessage.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends BlindDateMessageFindUniqueOrThrowArgs>(args: SelectSubset<T, BlindDateMessageFindUniqueOrThrowArgs<ExtArgs>>): Prisma__BlindDateMessageClient<$Result.GetResult<Prisma.$BlindDateMessagePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first BlindDateMessage that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateMessageFindFirstArgs} args - Arguments to find a BlindDateMessage
     * @example
     * // Get one BlindDateMessage
     * const blindDateMessage = await prisma.blindDateMessage.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends BlindDateMessageFindFirstArgs>(args?: SelectSubset<T, BlindDateMessageFindFirstArgs<ExtArgs>>): Prisma__BlindDateMessageClient<$Result.GetResult<Prisma.$BlindDateMessagePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first BlindDateMessage that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateMessageFindFirstOrThrowArgs} args - Arguments to find a BlindDateMessage
     * @example
     * // Get one BlindDateMessage
     * const blindDateMessage = await prisma.blindDateMessage.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends BlindDateMessageFindFirstOrThrowArgs>(args?: SelectSubset<T, BlindDateMessageFindFirstOrThrowArgs<ExtArgs>>): Prisma__BlindDateMessageClient<$Result.GetResult<Prisma.$BlindDateMessagePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more BlindDateMessages that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateMessageFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all BlindDateMessages
     * const blindDateMessages = await prisma.blindDateMessage.findMany()
     * 
     * // Get first 10 BlindDateMessages
     * const blindDateMessages = await prisma.blindDateMessage.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const blindDateMessageWithIdOnly = await prisma.blindDateMessage.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends BlindDateMessageFindManyArgs>(args?: SelectSubset<T, BlindDateMessageFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BlindDateMessagePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a BlindDateMessage.
     * @param {BlindDateMessageCreateArgs} args - Arguments to create a BlindDateMessage.
     * @example
     * // Create one BlindDateMessage
     * const BlindDateMessage = await prisma.blindDateMessage.create({
     *   data: {
     *     // ... data to create a BlindDateMessage
     *   }
     * })
     * 
     */
    create<T extends BlindDateMessageCreateArgs>(args: SelectSubset<T, BlindDateMessageCreateArgs<ExtArgs>>): Prisma__BlindDateMessageClient<$Result.GetResult<Prisma.$BlindDateMessagePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many BlindDateMessages.
     * @param {BlindDateMessageCreateManyArgs} args - Arguments to create many BlindDateMessages.
     * @example
     * // Create many BlindDateMessages
     * const blindDateMessage = await prisma.blindDateMessage.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends BlindDateMessageCreateManyArgs>(args?: SelectSubset<T, BlindDateMessageCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many BlindDateMessages and returns the data saved in the database.
     * @param {BlindDateMessageCreateManyAndReturnArgs} args - Arguments to create many BlindDateMessages.
     * @example
     * // Create many BlindDateMessages
     * const blindDateMessage = await prisma.blindDateMessage.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many BlindDateMessages and only return the `id`
     * const blindDateMessageWithIdOnly = await prisma.blindDateMessage.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends BlindDateMessageCreateManyAndReturnArgs>(args?: SelectSubset<T, BlindDateMessageCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BlindDateMessagePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a BlindDateMessage.
     * @param {BlindDateMessageDeleteArgs} args - Arguments to delete one BlindDateMessage.
     * @example
     * // Delete one BlindDateMessage
     * const BlindDateMessage = await prisma.blindDateMessage.delete({
     *   where: {
     *     // ... filter to delete one BlindDateMessage
     *   }
     * })
     * 
     */
    delete<T extends BlindDateMessageDeleteArgs>(args: SelectSubset<T, BlindDateMessageDeleteArgs<ExtArgs>>): Prisma__BlindDateMessageClient<$Result.GetResult<Prisma.$BlindDateMessagePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one BlindDateMessage.
     * @param {BlindDateMessageUpdateArgs} args - Arguments to update one BlindDateMessage.
     * @example
     * // Update one BlindDateMessage
     * const blindDateMessage = await prisma.blindDateMessage.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends BlindDateMessageUpdateArgs>(args: SelectSubset<T, BlindDateMessageUpdateArgs<ExtArgs>>): Prisma__BlindDateMessageClient<$Result.GetResult<Prisma.$BlindDateMessagePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more BlindDateMessages.
     * @param {BlindDateMessageDeleteManyArgs} args - Arguments to filter BlindDateMessages to delete.
     * @example
     * // Delete a few BlindDateMessages
     * const { count } = await prisma.blindDateMessage.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends BlindDateMessageDeleteManyArgs>(args?: SelectSubset<T, BlindDateMessageDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more BlindDateMessages.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateMessageUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many BlindDateMessages
     * const blindDateMessage = await prisma.blindDateMessage.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends BlindDateMessageUpdateManyArgs>(args: SelectSubset<T, BlindDateMessageUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more BlindDateMessages and returns the data updated in the database.
     * @param {BlindDateMessageUpdateManyAndReturnArgs} args - Arguments to update many BlindDateMessages.
     * @example
     * // Update many BlindDateMessages
     * const blindDateMessage = await prisma.blindDateMessage.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more BlindDateMessages and only return the `id`
     * const blindDateMessageWithIdOnly = await prisma.blindDateMessage.updateManyAndReturn({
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
    updateManyAndReturn<T extends BlindDateMessageUpdateManyAndReturnArgs>(args: SelectSubset<T, BlindDateMessageUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$BlindDateMessagePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one BlindDateMessage.
     * @param {BlindDateMessageUpsertArgs} args - Arguments to update or create a BlindDateMessage.
     * @example
     * // Update or create a BlindDateMessage
     * const blindDateMessage = await prisma.blindDateMessage.upsert({
     *   create: {
     *     // ... data to create a BlindDateMessage
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the BlindDateMessage we want to update
     *   }
     * })
     */
    upsert<T extends BlindDateMessageUpsertArgs>(args: SelectSubset<T, BlindDateMessageUpsertArgs<ExtArgs>>): Prisma__BlindDateMessageClient<$Result.GetResult<Prisma.$BlindDateMessagePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of BlindDateMessages.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateMessageCountArgs} args - Arguments to filter BlindDateMessages to count.
     * @example
     * // Count the number of BlindDateMessages
     * const count = await prisma.blindDateMessage.count({
     *   where: {
     *     // ... the filter for the BlindDateMessages we want to count
     *   }
     * })
    **/
    count<T extends BlindDateMessageCountArgs>(
      args?: Subset<T, BlindDateMessageCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], BlindDateMessageCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a BlindDateMessage.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateMessageAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends BlindDateMessageAggregateArgs>(args: Subset<T, BlindDateMessageAggregateArgs>): Prisma.PrismaPromise<GetBlindDateMessageAggregateType<T>>

    /**
     * Group by BlindDateMessage.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {BlindDateMessageGroupByArgs} args - Group by arguments.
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
      T extends BlindDateMessageGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: BlindDateMessageGroupByArgs['orderBy'] }
        : { orderBy?: BlindDateMessageGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, BlindDateMessageGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetBlindDateMessageGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the BlindDateMessage model
   */
  readonly fields: BlindDateMessageFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for BlindDateMessage.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__BlindDateMessageClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    session<T extends BlindDateSessionDefaultArgs<ExtArgs> = {}>(args?: Subset<T, BlindDateSessionDefaultArgs<ExtArgs>>): Prisma__BlindDateSessionClient<$Result.GetResult<Prisma.$BlindDateSessionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the BlindDateMessage model
   */
  interface BlindDateMessageFieldRefs {
    readonly id: FieldRef<"BlindDateMessage", 'String'>
    readonly sessionId: FieldRef<"BlindDateMessage", 'String'>
    readonly senderId: FieldRef<"BlindDateMessage", 'String'>
    readonly body: FieldRef<"BlindDateMessage", 'String'>
    readonly createdAt: FieldRef<"BlindDateMessage", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * BlindDateMessage findUnique
   */
  export type BlindDateMessageFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateMessage
     */
    select?: BlindDateMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateMessage
     */
    omit?: BlindDateMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateMessageInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateMessage to fetch.
     */
    where: BlindDateMessageWhereUniqueInput
  }

  /**
   * BlindDateMessage findUniqueOrThrow
   */
  export type BlindDateMessageFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateMessage
     */
    select?: BlindDateMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateMessage
     */
    omit?: BlindDateMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateMessageInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateMessage to fetch.
     */
    where: BlindDateMessageWhereUniqueInput
  }

  /**
   * BlindDateMessage findFirst
   */
  export type BlindDateMessageFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateMessage
     */
    select?: BlindDateMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateMessage
     */
    omit?: BlindDateMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateMessageInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateMessage to fetch.
     */
    where?: BlindDateMessageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BlindDateMessages to fetch.
     */
    orderBy?: BlindDateMessageOrderByWithRelationInput | BlindDateMessageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for BlindDateMessages.
     */
    cursor?: BlindDateMessageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BlindDateMessages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BlindDateMessages.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of BlindDateMessages.
     */
    distinct?: BlindDateMessageScalarFieldEnum | BlindDateMessageScalarFieldEnum[]
  }

  /**
   * BlindDateMessage findFirstOrThrow
   */
  export type BlindDateMessageFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateMessage
     */
    select?: BlindDateMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateMessage
     */
    omit?: BlindDateMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateMessageInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateMessage to fetch.
     */
    where?: BlindDateMessageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BlindDateMessages to fetch.
     */
    orderBy?: BlindDateMessageOrderByWithRelationInput | BlindDateMessageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for BlindDateMessages.
     */
    cursor?: BlindDateMessageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BlindDateMessages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BlindDateMessages.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of BlindDateMessages.
     */
    distinct?: BlindDateMessageScalarFieldEnum | BlindDateMessageScalarFieldEnum[]
  }

  /**
   * BlindDateMessage findMany
   */
  export type BlindDateMessageFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateMessage
     */
    select?: BlindDateMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateMessage
     */
    omit?: BlindDateMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateMessageInclude<ExtArgs> | null
    /**
     * Filter, which BlindDateMessages to fetch.
     */
    where?: BlindDateMessageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of BlindDateMessages to fetch.
     */
    orderBy?: BlindDateMessageOrderByWithRelationInput | BlindDateMessageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing BlindDateMessages.
     */
    cursor?: BlindDateMessageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` BlindDateMessages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` BlindDateMessages.
     */
    skip?: number
    distinct?: BlindDateMessageScalarFieldEnum | BlindDateMessageScalarFieldEnum[]
  }

  /**
   * BlindDateMessage create
   */
  export type BlindDateMessageCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateMessage
     */
    select?: BlindDateMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateMessage
     */
    omit?: BlindDateMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateMessageInclude<ExtArgs> | null
    /**
     * The data needed to create a BlindDateMessage.
     */
    data: XOR<BlindDateMessageCreateInput, BlindDateMessageUncheckedCreateInput>
  }

  /**
   * BlindDateMessage createMany
   */
  export type BlindDateMessageCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many BlindDateMessages.
     */
    data: BlindDateMessageCreateManyInput | BlindDateMessageCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * BlindDateMessage createManyAndReturn
   */
  export type BlindDateMessageCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateMessage
     */
    select?: BlindDateMessageSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateMessage
     */
    omit?: BlindDateMessageOmit<ExtArgs> | null
    /**
     * The data used to create many BlindDateMessages.
     */
    data: BlindDateMessageCreateManyInput | BlindDateMessageCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateMessageIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * BlindDateMessage update
   */
  export type BlindDateMessageUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateMessage
     */
    select?: BlindDateMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateMessage
     */
    omit?: BlindDateMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateMessageInclude<ExtArgs> | null
    /**
     * The data needed to update a BlindDateMessage.
     */
    data: XOR<BlindDateMessageUpdateInput, BlindDateMessageUncheckedUpdateInput>
    /**
     * Choose, which BlindDateMessage to update.
     */
    where: BlindDateMessageWhereUniqueInput
  }

  /**
   * BlindDateMessage updateMany
   */
  export type BlindDateMessageUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update BlindDateMessages.
     */
    data: XOR<BlindDateMessageUpdateManyMutationInput, BlindDateMessageUncheckedUpdateManyInput>
    /**
     * Filter which BlindDateMessages to update
     */
    where?: BlindDateMessageWhereInput
    /**
     * Limit how many BlindDateMessages to update.
     */
    limit?: number
  }

  /**
   * BlindDateMessage updateManyAndReturn
   */
  export type BlindDateMessageUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateMessage
     */
    select?: BlindDateMessageSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateMessage
     */
    omit?: BlindDateMessageOmit<ExtArgs> | null
    /**
     * The data used to update BlindDateMessages.
     */
    data: XOR<BlindDateMessageUpdateManyMutationInput, BlindDateMessageUncheckedUpdateManyInput>
    /**
     * Filter which BlindDateMessages to update
     */
    where?: BlindDateMessageWhereInput
    /**
     * Limit how many BlindDateMessages to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateMessageIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * BlindDateMessage upsert
   */
  export type BlindDateMessageUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateMessage
     */
    select?: BlindDateMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateMessage
     */
    omit?: BlindDateMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateMessageInclude<ExtArgs> | null
    /**
     * The filter to search for the BlindDateMessage to update in case it exists.
     */
    where: BlindDateMessageWhereUniqueInput
    /**
     * In case the BlindDateMessage found by the `where` argument doesn't exist, create a new BlindDateMessage with this data.
     */
    create: XOR<BlindDateMessageCreateInput, BlindDateMessageUncheckedCreateInput>
    /**
     * In case the BlindDateMessage was found with the provided `where` argument, update it with this data.
     */
    update: XOR<BlindDateMessageUpdateInput, BlindDateMessageUncheckedUpdateInput>
  }

  /**
   * BlindDateMessage delete
   */
  export type BlindDateMessageDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateMessage
     */
    select?: BlindDateMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateMessage
     */
    omit?: BlindDateMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateMessageInclude<ExtArgs> | null
    /**
     * Filter which BlindDateMessage to delete.
     */
    where: BlindDateMessageWhereUniqueInput
  }

  /**
   * BlindDateMessage deleteMany
   */
  export type BlindDateMessageDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which BlindDateMessages to delete
     */
    where?: BlindDateMessageWhereInput
    /**
     * Limit how many BlindDateMessages to delete.
     */
    limit?: number
  }

  /**
   * BlindDateMessage without action
   */
  export type BlindDateMessageDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the BlindDateMessage
     */
    select?: BlindDateMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the BlindDateMessage
     */
    omit?: BlindDateMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: BlindDateMessageInclude<ExtArgs> | null
  }


  /**
   * Model MatchmakingOperation
   */

  export type AggregateMatchmakingOperation = {
    _count: MatchmakingOperationCountAggregateOutputType | null
    _min: MatchmakingOperationMinAggregateOutputType | null
    _max: MatchmakingOperationMaxAggregateOutputType | null
  }

  export type MatchmakingOperationMinAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    sessionId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type MatchmakingOperationMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    sessionId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type MatchmakingOperationCountAggregateOutputType = {
    id: number
    userId: number
    idempotencyKey: number
    sessionId: number
    action: number
    createdAt: number
    _all: number
  }


  export type MatchmakingOperationMinAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    sessionId?: true
    action?: true
    createdAt?: true
  }

  export type MatchmakingOperationMaxAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    sessionId?: true
    action?: true
    createdAt?: true
  }

  export type MatchmakingOperationCountAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    sessionId?: true
    action?: true
    createdAt?: true
    _all?: true
  }

  export type MatchmakingOperationAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which MatchmakingOperation to aggregate.
     */
    where?: MatchmakingOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MatchmakingOperations to fetch.
     */
    orderBy?: MatchmakingOperationOrderByWithRelationInput | MatchmakingOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: MatchmakingOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MatchmakingOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MatchmakingOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned MatchmakingOperations
    **/
    _count?: true | MatchmakingOperationCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: MatchmakingOperationMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: MatchmakingOperationMaxAggregateInputType
  }

  export type GetMatchmakingOperationAggregateType<T extends MatchmakingOperationAggregateArgs> = {
        [P in keyof T & keyof AggregateMatchmakingOperation]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateMatchmakingOperation[P]>
      : GetScalarType<T[P], AggregateMatchmakingOperation[P]>
  }




  export type MatchmakingOperationGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: MatchmakingOperationWhereInput
    orderBy?: MatchmakingOperationOrderByWithAggregationInput | MatchmakingOperationOrderByWithAggregationInput[]
    by: MatchmakingOperationScalarFieldEnum[] | MatchmakingOperationScalarFieldEnum
    having?: MatchmakingOperationScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: MatchmakingOperationCountAggregateInputType | true
    _min?: MatchmakingOperationMinAggregateInputType
    _max?: MatchmakingOperationMaxAggregateInputType
  }

  export type MatchmakingOperationGroupByOutputType = {
    id: string
    userId: string
    idempotencyKey: string
    sessionId: string | null
    action: string
    createdAt: Date
    _count: MatchmakingOperationCountAggregateOutputType | null
    _min: MatchmakingOperationMinAggregateOutputType | null
    _max: MatchmakingOperationMaxAggregateOutputType | null
  }

  type GetMatchmakingOperationGroupByPayload<T extends MatchmakingOperationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<MatchmakingOperationGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof MatchmakingOperationGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], MatchmakingOperationGroupByOutputType[P]>
            : GetScalarType<T[P], MatchmakingOperationGroupByOutputType[P]>
        }
      >
    >


  export type MatchmakingOperationSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    sessionId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["matchmakingOperation"]>

  export type MatchmakingOperationSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    sessionId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["matchmakingOperation"]>

  export type MatchmakingOperationSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    sessionId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["matchmakingOperation"]>

  export type MatchmakingOperationSelectScalar = {
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    sessionId?: boolean
    action?: boolean
    createdAt?: boolean
  }

  export type MatchmakingOperationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "idempotencyKey" | "sessionId" | "action" | "createdAt", ExtArgs["result"]["matchmakingOperation"]>

  export type $MatchmakingOperationPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "MatchmakingOperation"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      idempotencyKey: string
      sessionId: string | null
      action: string
      createdAt: Date
    }, ExtArgs["result"]["matchmakingOperation"]>
    composites: {}
  }

  type MatchmakingOperationGetPayload<S extends boolean | null | undefined | MatchmakingOperationDefaultArgs> = $Result.GetResult<Prisma.$MatchmakingOperationPayload, S>

  type MatchmakingOperationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<MatchmakingOperationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: MatchmakingOperationCountAggregateInputType | true
    }

  export interface MatchmakingOperationDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['MatchmakingOperation'], meta: { name: 'MatchmakingOperation' } }
    /**
     * Find zero or one MatchmakingOperation that matches the filter.
     * @param {MatchmakingOperationFindUniqueArgs} args - Arguments to find a MatchmakingOperation
     * @example
     * // Get one MatchmakingOperation
     * const matchmakingOperation = await prisma.matchmakingOperation.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends MatchmakingOperationFindUniqueArgs>(args: SelectSubset<T, MatchmakingOperationFindUniqueArgs<ExtArgs>>): Prisma__MatchmakingOperationClient<$Result.GetResult<Prisma.$MatchmakingOperationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one MatchmakingOperation that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {MatchmakingOperationFindUniqueOrThrowArgs} args - Arguments to find a MatchmakingOperation
     * @example
     * // Get one MatchmakingOperation
     * const matchmakingOperation = await prisma.matchmakingOperation.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends MatchmakingOperationFindUniqueOrThrowArgs>(args: SelectSubset<T, MatchmakingOperationFindUniqueOrThrowArgs<ExtArgs>>): Prisma__MatchmakingOperationClient<$Result.GetResult<Prisma.$MatchmakingOperationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first MatchmakingOperation that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MatchmakingOperationFindFirstArgs} args - Arguments to find a MatchmakingOperation
     * @example
     * // Get one MatchmakingOperation
     * const matchmakingOperation = await prisma.matchmakingOperation.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends MatchmakingOperationFindFirstArgs>(args?: SelectSubset<T, MatchmakingOperationFindFirstArgs<ExtArgs>>): Prisma__MatchmakingOperationClient<$Result.GetResult<Prisma.$MatchmakingOperationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first MatchmakingOperation that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MatchmakingOperationFindFirstOrThrowArgs} args - Arguments to find a MatchmakingOperation
     * @example
     * // Get one MatchmakingOperation
     * const matchmakingOperation = await prisma.matchmakingOperation.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends MatchmakingOperationFindFirstOrThrowArgs>(args?: SelectSubset<T, MatchmakingOperationFindFirstOrThrowArgs<ExtArgs>>): Prisma__MatchmakingOperationClient<$Result.GetResult<Prisma.$MatchmakingOperationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more MatchmakingOperations that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MatchmakingOperationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all MatchmakingOperations
     * const matchmakingOperations = await prisma.matchmakingOperation.findMany()
     * 
     * // Get first 10 MatchmakingOperations
     * const matchmakingOperations = await prisma.matchmakingOperation.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const matchmakingOperationWithIdOnly = await prisma.matchmakingOperation.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends MatchmakingOperationFindManyArgs>(args?: SelectSubset<T, MatchmakingOperationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MatchmakingOperationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a MatchmakingOperation.
     * @param {MatchmakingOperationCreateArgs} args - Arguments to create a MatchmakingOperation.
     * @example
     * // Create one MatchmakingOperation
     * const MatchmakingOperation = await prisma.matchmakingOperation.create({
     *   data: {
     *     // ... data to create a MatchmakingOperation
     *   }
     * })
     * 
     */
    create<T extends MatchmakingOperationCreateArgs>(args: SelectSubset<T, MatchmakingOperationCreateArgs<ExtArgs>>): Prisma__MatchmakingOperationClient<$Result.GetResult<Prisma.$MatchmakingOperationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many MatchmakingOperations.
     * @param {MatchmakingOperationCreateManyArgs} args - Arguments to create many MatchmakingOperations.
     * @example
     * // Create many MatchmakingOperations
     * const matchmakingOperation = await prisma.matchmakingOperation.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends MatchmakingOperationCreateManyArgs>(args?: SelectSubset<T, MatchmakingOperationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many MatchmakingOperations and returns the data saved in the database.
     * @param {MatchmakingOperationCreateManyAndReturnArgs} args - Arguments to create many MatchmakingOperations.
     * @example
     * // Create many MatchmakingOperations
     * const matchmakingOperation = await prisma.matchmakingOperation.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many MatchmakingOperations and only return the `id`
     * const matchmakingOperationWithIdOnly = await prisma.matchmakingOperation.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends MatchmakingOperationCreateManyAndReturnArgs>(args?: SelectSubset<T, MatchmakingOperationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MatchmakingOperationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a MatchmakingOperation.
     * @param {MatchmakingOperationDeleteArgs} args - Arguments to delete one MatchmakingOperation.
     * @example
     * // Delete one MatchmakingOperation
     * const MatchmakingOperation = await prisma.matchmakingOperation.delete({
     *   where: {
     *     // ... filter to delete one MatchmakingOperation
     *   }
     * })
     * 
     */
    delete<T extends MatchmakingOperationDeleteArgs>(args: SelectSubset<T, MatchmakingOperationDeleteArgs<ExtArgs>>): Prisma__MatchmakingOperationClient<$Result.GetResult<Prisma.$MatchmakingOperationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one MatchmakingOperation.
     * @param {MatchmakingOperationUpdateArgs} args - Arguments to update one MatchmakingOperation.
     * @example
     * // Update one MatchmakingOperation
     * const matchmakingOperation = await prisma.matchmakingOperation.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends MatchmakingOperationUpdateArgs>(args: SelectSubset<T, MatchmakingOperationUpdateArgs<ExtArgs>>): Prisma__MatchmakingOperationClient<$Result.GetResult<Prisma.$MatchmakingOperationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more MatchmakingOperations.
     * @param {MatchmakingOperationDeleteManyArgs} args - Arguments to filter MatchmakingOperations to delete.
     * @example
     * // Delete a few MatchmakingOperations
     * const { count } = await prisma.matchmakingOperation.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends MatchmakingOperationDeleteManyArgs>(args?: SelectSubset<T, MatchmakingOperationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more MatchmakingOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MatchmakingOperationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many MatchmakingOperations
     * const matchmakingOperation = await prisma.matchmakingOperation.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends MatchmakingOperationUpdateManyArgs>(args: SelectSubset<T, MatchmakingOperationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more MatchmakingOperations and returns the data updated in the database.
     * @param {MatchmakingOperationUpdateManyAndReturnArgs} args - Arguments to update many MatchmakingOperations.
     * @example
     * // Update many MatchmakingOperations
     * const matchmakingOperation = await prisma.matchmakingOperation.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more MatchmakingOperations and only return the `id`
     * const matchmakingOperationWithIdOnly = await prisma.matchmakingOperation.updateManyAndReturn({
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
    updateManyAndReturn<T extends MatchmakingOperationUpdateManyAndReturnArgs>(args: SelectSubset<T, MatchmakingOperationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MatchmakingOperationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one MatchmakingOperation.
     * @param {MatchmakingOperationUpsertArgs} args - Arguments to update or create a MatchmakingOperation.
     * @example
     * // Update or create a MatchmakingOperation
     * const matchmakingOperation = await prisma.matchmakingOperation.upsert({
     *   create: {
     *     // ... data to create a MatchmakingOperation
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the MatchmakingOperation we want to update
     *   }
     * })
     */
    upsert<T extends MatchmakingOperationUpsertArgs>(args: SelectSubset<T, MatchmakingOperationUpsertArgs<ExtArgs>>): Prisma__MatchmakingOperationClient<$Result.GetResult<Prisma.$MatchmakingOperationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of MatchmakingOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MatchmakingOperationCountArgs} args - Arguments to filter MatchmakingOperations to count.
     * @example
     * // Count the number of MatchmakingOperations
     * const count = await prisma.matchmakingOperation.count({
     *   where: {
     *     // ... the filter for the MatchmakingOperations we want to count
     *   }
     * })
    **/
    count<T extends MatchmakingOperationCountArgs>(
      args?: Subset<T, MatchmakingOperationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], MatchmakingOperationCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a MatchmakingOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MatchmakingOperationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends MatchmakingOperationAggregateArgs>(args: Subset<T, MatchmakingOperationAggregateArgs>): Prisma.PrismaPromise<GetMatchmakingOperationAggregateType<T>>

    /**
     * Group by MatchmakingOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MatchmakingOperationGroupByArgs} args - Group by arguments.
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
      T extends MatchmakingOperationGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: MatchmakingOperationGroupByArgs['orderBy'] }
        : { orderBy?: MatchmakingOperationGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, MatchmakingOperationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetMatchmakingOperationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the MatchmakingOperation model
   */
  readonly fields: MatchmakingOperationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for MatchmakingOperation.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__MatchmakingOperationClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the MatchmakingOperation model
   */
  interface MatchmakingOperationFieldRefs {
    readonly id: FieldRef<"MatchmakingOperation", 'String'>
    readonly userId: FieldRef<"MatchmakingOperation", 'String'>
    readonly idempotencyKey: FieldRef<"MatchmakingOperation", 'String'>
    readonly sessionId: FieldRef<"MatchmakingOperation", 'String'>
    readonly action: FieldRef<"MatchmakingOperation", 'String'>
    readonly createdAt: FieldRef<"MatchmakingOperation", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * MatchmakingOperation findUnique
   */
  export type MatchmakingOperationFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MatchmakingOperation
     */
    select?: MatchmakingOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MatchmakingOperation
     */
    omit?: MatchmakingOperationOmit<ExtArgs> | null
    /**
     * Filter, which MatchmakingOperation to fetch.
     */
    where: MatchmakingOperationWhereUniqueInput
  }

  /**
   * MatchmakingOperation findUniqueOrThrow
   */
  export type MatchmakingOperationFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MatchmakingOperation
     */
    select?: MatchmakingOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MatchmakingOperation
     */
    omit?: MatchmakingOperationOmit<ExtArgs> | null
    /**
     * Filter, which MatchmakingOperation to fetch.
     */
    where: MatchmakingOperationWhereUniqueInput
  }

  /**
   * MatchmakingOperation findFirst
   */
  export type MatchmakingOperationFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MatchmakingOperation
     */
    select?: MatchmakingOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MatchmakingOperation
     */
    omit?: MatchmakingOperationOmit<ExtArgs> | null
    /**
     * Filter, which MatchmakingOperation to fetch.
     */
    where?: MatchmakingOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MatchmakingOperations to fetch.
     */
    orderBy?: MatchmakingOperationOrderByWithRelationInput | MatchmakingOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for MatchmakingOperations.
     */
    cursor?: MatchmakingOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MatchmakingOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MatchmakingOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of MatchmakingOperations.
     */
    distinct?: MatchmakingOperationScalarFieldEnum | MatchmakingOperationScalarFieldEnum[]
  }

  /**
   * MatchmakingOperation findFirstOrThrow
   */
  export type MatchmakingOperationFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MatchmakingOperation
     */
    select?: MatchmakingOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MatchmakingOperation
     */
    omit?: MatchmakingOperationOmit<ExtArgs> | null
    /**
     * Filter, which MatchmakingOperation to fetch.
     */
    where?: MatchmakingOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MatchmakingOperations to fetch.
     */
    orderBy?: MatchmakingOperationOrderByWithRelationInput | MatchmakingOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for MatchmakingOperations.
     */
    cursor?: MatchmakingOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MatchmakingOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MatchmakingOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of MatchmakingOperations.
     */
    distinct?: MatchmakingOperationScalarFieldEnum | MatchmakingOperationScalarFieldEnum[]
  }

  /**
   * MatchmakingOperation findMany
   */
  export type MatchmakingOperationFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MatchmakingOperation
     */
    select?: MatchmakingOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MatchmakingOperation
     */
    omit?: MatchmakingOperationOmit<ExtArgs> | null
    /**
     * Filter, which MatchmakingOperations to fetch.
     */
    where?: MatchmakingOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MatchmakingOperations to fetch.
     */
    orderBy?: MatchmakingOperationOrderByWithRelationInput | MatchmakingOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing MatchmakingOperations.
     */
    cursor?: MatchmakingOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MatchmakingOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MatchmakingOperations.
     */
    skip?: number
    distinct?: MatchmakingOperationScalarFieldEnum | MatchmakingOperationScalarFieldEnum[]
  }

  /**
   * MatchmakingOperation create
   */
  export type MatchmakingOperationCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MatchmakingOperation
     */
    select?: MatchmakingOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MatchmakingOperation
     */
    omit?: MatchmakingOperationOmit<ExtArgs> | null
    /**
     * The data needed to create a MatchmakingOperation.
     */
    data: XOR<MatchmakingOperationCreateInput, MatchmakingOperationUncheckedCreateInput>
  }

  /**
   * MatchmakingOperation createMany
   */
  export type MatchmakingOperationCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many MatchmakingOperations.
     */
    data: MatchmakingOperationCreateManyInput | MatchmakingOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * MatchmakingOperation createManyAndReturn
   */
  export type MatchmakingOperationCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MatchmakingOperation
     */
    select?: MatchmakingOperationSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the MatchmakingOperation
     */
    omit?: MatchmakingOperationOmit<ExtArgs> | null
    /**
     * The data used to create many MatchmakingOperations.
     */
    data: MatchmakingOperationCreateManyInput | MatchmakingOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * MatchmakingOperation update
   */
  export type MatchmakingOperationUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MatchmakingOperation
     */
    select?: MatchmakingOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MatchmakingOperation
     */
    omit?: MatchmakingOperationOmit<ExtArgs> | null
    /**
     * The data needed to update a MatchmakingOperation.
     */
    data: XOR<MatchmakingOperationUpdateInput, MatchmakingOperationUncheckedUpdateInput>
    /**
     * Choose, which MatchmakingOperation to update.
     */
    where: MatchmakingOperationWhereUniqueInput
  }

  /**
   * MatchmakingOperation updateMany
   */
  export type MatchmakingOperationUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update MatchmakingOperations.
     */
    data: XOR<MatchmakingOperationUpdateManyMutationInput, MatchmakingOperationUncheckedUpdateManyInput>
    /**
     * Filter which MatchmakingOperations to update
     */
    where?: MatchmakingOperationWhereInput
    /**
     * Limit how many MatchmakingOperations to update.
     */
    limit?: number
  }

  /**
   * MatchmakingOperation updateManyAndReturn
   */
  export type MatchmakingOperationUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MatchmakingOperation
     */
    select?: MatchmakingOperationSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the MatchmakingOperation
     */
    omit?: MatchmakingOperationOmit<ExtArgs> | null
    /**
     * The data used to update MatchmakingOperations.
     */
    data: XOR<MatchmakingOperationUpdateManyMutationInput, MatchmakingOperationUncheckedUpdateManyInput>
    /**
     * Filter which MatchmakingOperations to update
     */
    where?: MatchmakingOperationWhereInput
    /**
     * Limit how many MatchmakingOperations to update.
     */
    limit?: number
  }

  /**
   * MatchmakingOperation upsert
   */
  export type MatchmakingOperationUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MatchmakingOperation
     */
    select?: MatchmakingOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MatchmakingOperation
     */
    omit?: MatchmakingOperationOmit<ExtArgs> | null
    /**
     * The filter to search for the MatchmakingOperation to update in case it exists.
     */
    where: MatchmakingOperationWhereUniqueInput
    /**
     * In case the MatchmakingOperation found by the `where` argument doesn't exist, create a new MatchmakingOperation with this data.
     */
    create: XOR<MatchmakingOperationCreateInput, MatchmakingOperationUncheckedCreateInput>
    /**
     * In case the MatchmakingOperation was found with the provided `where` argument, update it with this data.
     */
    update: XOR<MatchmakingOperationUpdateInput, MatchmakingOperationUncheckedUpdateInput>
  }

  /**
   * MatchmakingOperation delete
   */
  export type MatchmakingOperationDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MatchmakingOperation
     */
    select?: MatchmakingOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MatchmakingOperation
     */
    omit?: MatchmakingOperationOmit<ExtArgs> | null
    /**
     * Filter which MatchmakingOperation to delete.
     */
    where: MatchmakingOperationWhereUniqueInput
  }

  /**
   * MatchmakingOperation deleteMany
   */
  export type MatchmakingOperationDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which MatchmakingOperations to delete
     */
    where?: MatchmakingOperationWhereInput
    /**
     * Limit how many MatchmakingOperations to delete.
     */
    limit?: number
  }

  /**
   * MatchmakingOperation without action
   */
  export type MatchmakingOperationDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MatchmakingOperation
     */
    select?: MatchmakingOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MatchmakingOperation
     */
    omit?: MatchmakingOperationOmit<ExtArgs> | null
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
    publishedAt: Date | null
    createdAt: Date | null
  }

  export type OutboxEventMaxAggregateOutputType = {
    id: string | null
    topic: string | null
    publishedAt: Date | null
    createdAt: Date | null
  }

  export type OutboxEventCountAggregateOutputType = {
    id: number
    topic: number
    payload: number
    publishedAt: number
    createdAt: number
    _all: number
  }


  export type OutboxEventMinAggregateInputType = {
    id?: true
    topic?: true
    publishedAt?: true
    createdAt?: true
  }

  export type OutboxEventMaxAggregateInputType = {
    id?: true
    topic?: true
    publishedAt?: true
    createdAt?: true
  }

  export type OutboxEventCountAggregateInputType = {
    id?: true
    topic?: true
    payload?: true
    publishedAt?: true
    createdAt?: true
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
    payload: JsonValue
    publishedAt: Date | null
    createdAt: Date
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
    payload?: boolean
    publishedAt?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["outboxEvent"]>

  export type OutboxEventSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    topic?: boolean
    payload?: boolean
    publishedAt?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["outboxEvent"]>

  export type OutboxEventSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    topic?: boolean
    payload?: boolean
    publishedAt?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["outboxEvent"]>

  export type OutboxEventSelectScalar = {
    id?: boolean
    topic?: boolean
    payload?: boolean
    publishedAt?: boolean
    createdAt?: boolean
  }

  export type OutboxEventOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "topic" | "payload" | "publishedAt" | "createdAt", ExtArgs["result"]["outboxEvent"]>

  export type $OutboxEventPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "OutboxEvent"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      topic: string
      payload: Prisma.JsonValue
      publishedAt: Date | null
      createdAt: Date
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
    readonly payload: FieldRef<"OutboxEvent", 'Json'>
    readonly publishedAt: FieldRef<"OutboxEvent", 'DateTime'>
    readonly createdAt: FieldRef<"OutboxEvent", 'DateTime'>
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


  export const BlindDateSessionScalarFieldEnum: {
    id: 'id',
    status: 'status',
    compatibilityScore: 'compatibilityScore',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type BlindDateSessionScalarFieldEnum = (typeof BlindDateSessionScalarFieldEnum)[keyof typeof BlindDateSessionScalarFieldEnum]


  export const BlindDateParticipantScalarFieldEnum: {
    sessionId: 'sessionId',
    userId: 'userId',
    revealed: 'revealed',
    joinedAt: 'joinedAt'
  };

  export type BlindDateParticipantScalarFieldEnum = (typeof BlindDateParticipantScalarFieldEnum)[keyof typeof BlindDateParticipantScalarFieldEnum]


  export const BlindDateMessageScalarFieldEnum: {
    id: 'id',
    sessionId: 'sessionId',
    senderId: 'senderId',
    body: 'body',
    createdAt: 'createdAt'
  };

  export type BlindDateMessageScalarFieldEnum = (typeof BlindDateMessageScalarFieldEnum)[keyof typeof BlindDateMessageScalarFieldEnum]


  export const MatchmakingOperationScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    idempotencyKey: 'idempotencyKey',
    sessionId: 'sessionId',
    action: 'action',
    createdAt: 'createdAt'
  };

  export type MatchmakingOperationScalarFieldEnum = (typeof MatchmakingOperationScalarFieldEnum)[keyof typeof MatchmakingOperationScalarFieldEnum]


  export const OutboxEventScalarFieldEnum: {
    id: 'id',
    topic: 'topic',
    payload: 'payload',
    publishedAt: 'publishedAt',
    createdAt: 'createdAt'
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
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>
    


  /**
   * Reference to a field of type 'Float[]'
   */
  export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float[]'>
    


  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'DateTime[]'
   */
  export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>
    


  /**
   * Reference to a field of type 'Boolean'
   */
  export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>
    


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


  export type BlindDateSessionWhereInput = {
    AND?: BlindDateSessionWhereInput | BlindDateSessionWhereInput[]
    OR?: BlindDateSessionWhereInput[]
    NOT?: BlindDateSessionWhereInput | BlindDateSessionWhereInput[]
    id?: UuidFilter<"BlindDateSession"> | string
    status?: StringFilter<"BlindDateSession"> | string
    compatibilityScore?: FloatFilter<"BlindDateSession"> | number
    createdAt?: DateTimeFilter<"BlindDateSession"> | Date | string
    updatedAt?: DateTimeFilter<"BlindDateSession"> | Date | string
    participants?: BlindDateParticipantListRelationFilter
    messages?: BlindDateMessageListRelationFilter
  }

  export type BlindDateSessionOrderByWithRelationInput = {
    id?: SortOrder
    status?: SortOrder
    compatibilityScore?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    participants?: BlindDateParticipantOrderByRelationAggregateInput
    messages?: BlindDateMessageOrderByRelationAggregateInput
  }

  export type BlindDateSessionWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: BlindDateSessionWhereInput | BlindDateSessionWhereInput[]
    OR?: BlindDateSessionWhereInput[]
    NOT?: BlindDateSessionWhereInput | BlindDateSessionWhereInput[]
    status?: StringFilter<"BlindDateSession"> | string
    compatibilityScore?: FloatFilter<"BlindDateSession"> | number
    createdAt?: DateTimeFilter<"BlindDateSession"> | Date | string
    updatedAt?: DateTimeFilter<"BlindDateSession"> | Date | string
    participants?: BlindDateParticipantListRelationFilter
    messages?: BlindDateMessageListRelationFilter
  }, "id">

  export type BlindDateSessionOrderByWithAggregationInput = {
    id?: SortOrder
    status?: SortOrder
    compatibilityScore?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: BlindDateSessionCountOrderByAggregateInput
    _avg?: BlindDateSessionAvgOrderByAggregateInput
    _max?: BlindDateSessionMaxOrderByAggregateInput
    _min?: BlindDateSessionMinOrderByAggregateInput
    _sum?: BlindDateSessionSumOrderByAggregateInput
  }

  export type BlindDateSessionScalarWhereWithAggregatesInput = {
    AND?: BlindDateSessionScalarWhereWithAggregatesInput | BlindDateSessionScalarWhereWithAggregatesInput[]
    OR?: BlindDateSessionScalarWhereWithAggregatesInput[]
    NOT?: BlindDateSessionScalarWhereWithAggregatesInput | BlindDateSessionScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"BlindDateSession"> | string
    status?: StringWithAggregatesFilter<"BlindDateSession"> | string
    compatibilityScore?: FloatWithAggregatesFilter<"BlindDateSession"> | number
    createdAt?: DateTimeWithAggregatesFilter<"BlindDateSession"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"BlindDateSession"> | Date | string
  }

  export type BlindDateParticipantWhereInput = {
    AND?: BlindDateParticipantWhereInput | BlindDateParticipantWhereInput[]
    OR?: BlindDateParticipantWhereInput[]
    NOT?: BlindDateParticipantWhereInput | BlindDateParticipantWhereInput[]
    sessionId?: UuidFilter<"BlindDateParticipant"> | string
    userId?: UuidFilter<"BlindDateParticipant"> | string
    revealed?: BoolFilter<"BlindDateParticipant"> | boolean
    joinedAt?: DateTimeFilter<"BlindDateParticipant"> | Date | string
    session?: XOR<BlindDateSessionScalarRelationFilter, BlindDateSessionWhereInput>
  }

  export type BlindDateParticipantOrderByWithRelationInput = {
    sessionId?: SortOrder
    userId?: SortOrder
    revealed?: SortOrder
    joinedAt?: SortOrder
    session?: BlindDateSessionOrderByWithRelationInput
  }

  export type BlindDateParticipantWhereUniqueInput = Prisma.AtLeast<{
    sessionId_userId?: BlindDateParticipantSessionIdUserIdCompoundUniqueInput
    AND?: BlindDateParticipantWhereInput | BlindDateParticipantWhereInput[]
    OR?: BlindDateParticipantWhereInput[]
    NOT?: BlindDateParticipantWhereInput | BlindDateParticipantWhereInput[]
    sessionId?: UuidFilter<"BlindDateParticipant"> | string
    userId?: UuidFilter<"BlindDateParticipant"> | string
    revealed?: BoolFilter<"BlindDateParticipant"> | boolean
    joinedAt?: DateTimeFilter<"BlindDateParticipant"> | Date | string
    session?: XOR<BlindDateSessionScalarRelationFilter, BlindDateSessionWhereInput>
  }, "sessionId_userId">

  export type BlindDateParticipantOrderByWithAggregationInput = {
    sessionId?: SortOrder
    userId?: SortOrder
    revealed?: SortOrder
    joinedAt?: SortOrder
    _count?: BlindDateParticipantCountOrderByAggregateInput
    _max?: BlindDateParticipantMaxOrderByAggregateInput
    _min?: BlindDateParticipantMinOrderByAggregateInput
  }

  export type BlindDateParticipantScalarWhereWithAggregatesInput = {
    AND?: BlindDateParticipantScalarWhereWithAggregatesInput | BlindDateParticipantScalarWhereWithAggregatesInput[]
    OR?: BlindDateParticipantScalarWhereWithAggregatesInput[]
    NOT?: BlindDateParticipantScalarWhereWithAggregatesInput | BlindDateParticipantScalarWhereWithAggregatesInput[]
    sessionId?: UuidWithAggregatesFilter<"BlindDateParticipant"> | string
    userId?: UuidWithAggregatesFilter<"BlindDateParticipant"> | string
    revealed?: BoolWithAggregatesFilter<"BlindDateParticipant"> | boolean
    joinedAt?: DateTimeWithAggregatesFilter<"BlindDateParticipant"> | Date | string
  }

  export type BlindDateMessageWhereInput = {
    AND?: BlindDateMessageWhereInput | BlindDateMessageWhereInput[]
    OR?: BlindDateMessageWhereInput[]
    NOT?: BlindDateMessageWhereInput | BlindDateMessageWhereInput[]
    id?: UuidFilter<"BlindDateMessage"> | string
    sessionId?: UuidFilter<"BlindDateMessage"> | string
    senderId?: UuidFilter<"BlindDateMessage"> | string
    body?: StringFilter<"BlindDateMessage"> | string
    createdAt?: DateTimeFilter<"BlindDateMessage"> | Date | string
    session?: XOR<BlindDateSessionScalarRelationFilter, BlindDateSessionWhereInput>
  }

  export type BlindDateMessageOrderByWithRelationInput = {
    id?: SortOrder
    sessionId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    createdAt?: SortOrder
    session?: BlindDateSessionOrderByWithRelationInput
  }

  export type BlindDateMessageWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: BlindDateMessageWhereInput | BlindDateMessageWhereInput[]
    OR?: BlindDateMessageWhereInput[]
    NOT?: BlindDateMessageWhereInput | BlindDateMessageWhereInput[]
    sessionId?: UuidFilter<"BlindDateMessage"> | string
    senderId?: UuidFilter<"BlindDateMessage"> | string
    body?: StringFilter<"BlindDateMessage"> | string
    createdAt?: DateTimeFilter<"BlindDateMessage"> | Date | string
    session?: XOR<BlindDateSessionScalarRelationFilter, BlindDateSessionWhereInput>
  }, "id">

  export type BlindDateMessageOrderByWithAggregationInput = {
    id?: SortOrder
    sessionId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    createdAt?: SortOrder
    _count?: BlindDateMessageCountOrderByAggregateInput
    _max?: BlindDateMessageMaxOrderByAggregateInput
    _min?: BlindDateMessageMinOrderByAggregateInput
  }

  export type BlindDateMessageScalarWhereWithAggregatesInput = {
    AND?: BlindDateMessageScalarWhereWithAggregatesInput | BlindDateMessageScalarWhereWithAggregatesInput[]
    OR?: BlindDateMessageScalarWhereWithAggregatesInput[]
    NOT?: BlindDateMessageScalarWhereWithAggregatesInput | BlindDateMessageScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"BlindDateMessage"> | string
    sessionId?: UuidWithAggregatesFilter<"BlindDateMessage"> | string
    senderId?: UuidWithAggregatesFilter<"BlindDateMessage"> | string
    body?: StringWithAggregatesFilter<"BlindDateMessage"> | string
    createdAt?: DateTimeWithAggregatesFilter<"BlindDateMessage"> | Date | string
  }

  export type MatchmakingOperationWhereInput = {
    AND?: MatchmakingOperationWhereInput | MatchmakingOperationWhereInput[]
    OR?: MatchmakingOperationWhereInput[]
    NOT?: MatchmakingOperationWhereInput | MatchmakingOperationWhereInput[]
    id?: UuidFilter<"MatchmakingOperation"> | string
    userId?: UuidFilter<"MatchmakingOperation"> | string
    idempotencyKey?: UuidFilter<"MatchmakingOperation"> | string
    sessionId?: UuidNullableFilter<"MatchmakingOperation"> | string | null
    action?: StringFilter<"MatchmakingOperation"> | string
    createdAt?: DateTimeFilter<"MatchmakingOperation"> | Date | string
  }

  export type MatchmakingOperationOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    sessionId?: SortOrderInput | SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type MatchmakingOperationWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    userId_idempotencyKey?: MatchmakingOperationUserIdIdempotencyKeyCompoundUniqueInput
    AND?: MatchmakingOperationWhereInput | MatchmakingOperationWhereInput[]
    OR?: MatchmakingOperationWhereInput[]
    NOT?: MatchmakingOperationWhereInput | MatchmakingOperationWhereInput[]
    userId?: UuidFilter<"MatchmakingOperation"> | string
    idempotencyKey?: UuidFilter<"MatchmakingOperation"> | string
    sessionId?: UuidNullableFilter<"MatchmakingOperation"> | string | null
    action?: StringFilter<"MatchmakingOperation"> | string
    createdAt?: DateTimeFilter<"MatchmakingOperation"> | Date | string
  }, "id" | "userId_idempotencyKey">

  export type MatchmakingOperationOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    sessionId?: SortOrderInput | SortOrder
    action?: SortOrder
    createdAt?: SortOrder
    _count?: MatchmakingOperationCountOrderByAggregateInput
    _max?: MatchmakingOperationMaxOrderByAggregateInput
    _min?: MatchmakingOperationMinOrderByAggregateInput
  }

  export type MatchmakingOperationScalarWhereWithAggregatesInput = {
    AND?: MatchmakingOperationScalarWhereWithAggregatesInput | MatchmakingOperationScalarWhereWithAggregatesInput[]
    OR?: MatchmakingOperationScalarWhereWithAggregatesInput[]
    NOT?: MatchmakingOperationScalarWhereWithAggregatesInput | MatchmakingOperationScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"MatchmakingOperation"> | string
    userId?: UuidWithAggregatesFilter<"MatchmakingOperation"> | string
    idempotencyKey?: UuidWithAggregatesFilter<"MatchmakingOperation"> | string
    sessionId?: UuidNullableWithAggregatesFilter<"MatchmakingOperation"> | string | null
    action?: StringWithAggregatesFilter<"MatchmakingOperation"> | string
    createdAt?: DateTimeWithAggregatesFilter<"MatchmakingOperation"> | Date | string
  }

  export type OutboxEventWhereInput = {
    AND?: OutboxEventWhereInput | OutboxEventWhereInput[]
    OR?: OutboxEventWhereInput[]
    NOT?: OutboxEventWhereInput | OutboxEventWhereInput[]
    id?: UuidFilter<"OutboxEvent"> | string
    topic?: StringFilter<"OutboxEvent"> | string
    payload?: JsonFilter<"OutboxEvent">
    publishedAt?: DateTimeNullableFilter<"OutboxEvent"> | Date | string | null
    createdAt?: DateTimeFilter<"OutboxEvent"> | Date | string
  }

  export type OutboxEventOrderByWithRelationInput = {
    id?: SortOrder
    topic?: SortOrder
    payload?: SortOrder
    publishedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
  }

  export type OutboxEventWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: OutboxEventWhereInput | OutboxEventWhereInput[]
    OR?: OutboxEventWhereInput[]
    NOT?: OutboxEventWhereInput | OutboxEventWhereInput[]
    topic?: StringFilter<"OutboxEvent"> | string
    payload?: JsonFilter<"OutboxEvent">
    publishedAt?: DateTimeNullableFilter<"OutboxEvent"> | Date | string | null
    createdAt?: DateTimeFilter<"OutboxEvent"> | Date | string
  }, "id">

  export type OutboxEventOrderByWithAggregationInput = {
    id?: SortOrder
    topic?: SortOrder
    payload?: SortOrder
    publishedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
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
    payload?: JsonWithAggregatesFilter<"OutboxEvent">
    publishedAt?: DateTimeNullableWithAggregatesFilter<"OutboxEvent"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"OutboxEvent"> | Date | string
  }

  export type BlindDateSessionCreateInput = {
    id?: string
    status?: string
    compatibilityScore?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    participants?: BlindDateParticipantCreateNestedManyWithoutSessionInput
    messages?: BlindDateMessageCreateNestedManyWithoutSessionInput
  }

  export type BlindDateSessionUncheckedCreateInput = {
    id?: string
    status?: string
    compatibilityScore?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    participants?: BlindDateParticipantUncheckedCreateNestedManyWithoutSessionInput
    messages?: BlindDateMessageUncheckedCreateNestedManyWithoutSessionInput
  }

  export type BlindDateSessionUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    compatibilityScore?: FloatFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    participants?: BlindDateParticipantUpdateManyWithoutSessionNestedInput
    messages?: BlindDateMessageUpdateManyWithoutSessionNestedInput
  }

  export type BlindDateSessionUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    compatibilityScore?: FloatFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    participants?: BlindDateParticipantUncheckedUpdateManyWithoutSessionNestedInput
    messages?: BlindDateMessageUncheckedUpdateManyWithoutSessionNestedInput
  }

  export type BlindDateSessionCreateManyInput = {
    id?: string
    status?: string
    compatibilityScore?: number
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type BlindDateSessionUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    compatibilityScore?: FloatFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BlindDateSessionUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    compatibilityScore?: FloatFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BlindDateParticipantCreateInput = {
    userId: string
    revealed?: boolean
    joinedAt?: Date | string
    session: BlindDateSessionCreateNestedOneWithoutParticipantsInput
  }

  export type BlindDateParticipantUncheckedCreateInput = {
    sessionId: string
    userId: string
    revealed?: boolean
    joinedAt?: Date | string
  }

  export type BlindDateParticipantUpdateInput = {
    userId?: StringFieldUpdateOperationsInput | string
    revealed?: BoolFieldUpdateOperationsInput | boolean
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    session?: BlindDateSessionUpdateOneRequiredWithoutParticipantsNestedInput
  }

  export type BlindDateParticipantUncheckedUpdateInput = {
    sessionId?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    revealed?: BoolFieldUpdateOperationsInput | boolean
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BlindDateParticipantCreateManyInput = {
    sessionId: string
    userId: string
    revealed?: boolean
    joinedAt?: Date | string
  }

  export type BlindDateParticipantUpdateManyMutationInput = {
    userId?: StringFieldUpdateOperationsInput | string
    revealed?: BoolFieldUpdateOperationsInput | boolean
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BlindDateParticipantUncheckedUpdateManyInput = {
    sessionId?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    revealed?: BoolFieldUpdateOperationsInput | boolean
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BlindDateMessageCreateInput = {
    id?: string
    senderId: string
    body: string
    createdAt?: Date | string
    session: BlindDateSessionCreateNestedOneWithoutMessagesInput
  }

  export type BlindDateMessageUncheckedCreateInput = {
    id?: string
    sessionId: string
    senderId: string
    body: string
    createdAt?: Date | string
  }

  export type BlindDateMessageUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    session?: BlindDateSessionUpdateOneRequiredWithoutMessagesNestedInput
  }

  export type BlindDateMessageUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    sessionId?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BlindDateMessageCreateManyInput = {
    id?: string
    sessionId: string
    senderId: string
    body: string
    createdAt?: Date | string
  }

  export type BlindDateMessageUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BlindDateMessageUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    sessionId?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MatchmakingOperationCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    sessionId?: string | null
    action: string
    createdAt?: Date | string
  }

  export type MatchmakingOperationUncheckedCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    sessionId?: string | null
    action: string
    createdAt?: Date | string
  }

  export type MatchmakingOperationUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    sessionId?: NullableStringFieldUpdateOperationsInput | string | null
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MatchmakingOperationUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    sessionId?: NullableStringFieldUpdateOperationsInput | string | null
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MatchmakingOperationCreateManyInput = {
    id?: string
    userId: string
    idempotencyKey: string
    sessionId?: string | null
    action: string
    createdAt?: Date | string
  }

  export type MatchmakingOperationUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    sessionId?: NullableStringFieldUpdateOperationsInput | string | null
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MatchmakingOperationUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    sessionId?: NullableStringFieldUpdateOperationsInput | string | null
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OutboxEventCreateInput = {
    id?: string
    topic: string
    payload: JsonNullValueInput | InputJsonValue
    publishedAt?: Date | string | null
    createdAt?: Date | string
  }

  export type OutboxEventUncheckedCreateInput = {
    id?: string
    topic: string
    payload: JsonNullValueInput | InputJsonValue
    publishedAt?: Date | string | null
    createdAt?: Date | string
  }

  export type OutboxEventUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    publishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OutboxEventUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    publishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OutboxEventCreateManyInput = {
    id?: string
    topic: string
    payload: JsonNullValueInput | InputJsonValue
    publishedAt?: Date | string | null
    createdAt?: Date | string
  }

  export type OutboxEventUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    publishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OutboxEventUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    payload?: JsonNullValueInput | InputJsonValue
    publishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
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

  export type FloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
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

  export type BlindDateParticipantListRelationFilter = {
    every?: BlindDateParticipantWhereInput
    some?: BlindDateParticipantWhereInput
    none?: BlindDateParticipantWhereInput
  }

  export type BlindDateMessageListRelationFilter = {
    every?: BlindDateMessageWhereInput
    some?: BlindDateMessageWhereInput
    none?: BlindDateMessageWhereInput
  }

  export type BlindDateParticipantOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type BlindDateMessageOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type BlindDateSessionCountOrderByAggregateInput = {
    id?: SortOrder
    status?: SortOrder
    compatibilityScore?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type BlindDateSessionAvgOrderByAggregateInput = {
    compatibilityScore?: SortOrder
  }

  export type BlindDateSessionMaxOrderByAggregateInput = {
    id?: SortOrder
    status?: SortOrder
    compatibilityScore?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type BlindDateSessionMinOrderByAggregateInput = {
    id?: SortOrder
    status?: SortOrder
    compatibilityScore?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type BlindDateSessionSumOrderByAggregateInput = {
    compatibilityScore?: SortOrder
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

  export type FloatWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedFloatFilter<$PrismaModel>
    _min?: NestedFloatFilter<$PrismaModel>
    _max?: NestedFloatFilter<$PrismaModel>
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

  export type BoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type BlindDateSessionScalarRelationFilter = {
    is?: BlindDateSessionWhereInput
    isNot?: BlindDateSessionWhereInput
  }

  export type BlindDateParticipantSessionIdUserIdCompoundUniqueInput = {
    sessionId: string
    userId: string
  }

  export type BlindDateParticipantCountOrderByAggregateInput = {
    sessionId?: SortOrder
    userId?: SortOrder
    revealed?: SortOrder
    joinedAt?: SortOrder
  }

  export type BlindDateParticipantMaxOrderByAggregateInput = {
    sessionId?: SortOrder
    userId?: SortOrder
    revealed?: SortOrder
    joinedAt?: SortOrder
  }

  export type BlindDateParticipantMinOrderByAggregateInput = {
    sessionId?: SortOrder
    userId?: SortOrder
    revealed?: SortOrder
    joinedAt?: SortOrder
  }

  export type BoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type BlindDateMessageCountOrderByAggregateInput = {
    id?: SortOrder
    sessionId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    createdAt?: SortOrder
  }

  export type BlindDateMessageMaxOrderByAggregateInput = {
    id?: SortOrder
    sessionId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    createdAt?: SortOrder
  }

  export type BlindDateMessageMinOrderByAggregateInput = {
    id?: SortOrder
    sessionId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    createdAt?: SortOrder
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

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type MatchmakingOperationUserIdIdempotencyKeyCompoundUniqueInput = {
    userId: string
    idempotencyKey: string
  }

  export type MatchmakingOperationCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    sessionId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type MatchmakingOperationMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    sessionId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type MatchmakingOperationMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    sessionId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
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

  export type OutboxEventCountOrderByAggregateInput = {
    id?: SortOrder
    topic?: SortOrder
    payload?: SortOrder
    publishedAt?: SortOrder
    createdAt?: SortOrder
  }

  export type OutboxEventMaxOrderByAggregateInput = {
    id?: SortOrder
    topic?: SortOrder
    publishedAt?: SortOrder
    createdAt?: SortOrder
  }

  export type OutboxEventMinOrderByAggregateInput = {
    id?: SortOrder
    topic?: SortOrder
    publishedAt?: SortOrder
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

  export type BlindDateParticipantCreateNestedManyWithoutSessionInput = {
    create?: XOR<BlindDateParticipantCreateWithoutSessionInput, BlindDateParticipantUncheckedCreateWithoutSessionInput> | BlindDateParticipantCreateWithoutSessionInput[] | BlindDateParticipantUncheckedCreateWithoutSessionInput[]
    connectOrCreate?: BlindDateParticipantCreateOrConnectWithoutSessionInput | BlindDateParticipantCreateOrConnectWithoutSessionInput[]
    createMany?: BlindDateParticipantCreateManySessionInputEnvelope
    connect?: BlindDateParticipantWhereUniqueInput | BlindDateParticipantWhereUniqueInput[]
  }

  export type BlindDateMessageCreateNestedManyWithoutSessionInput = {
    create?: XOR<BlindDateMessageCreateWithoutSessionInput, BlindDateMessageUncheckedCreateWithoutSessionInput> | BlindDateMessageCreateWithoutSessionInput[] | BlindDateMessageUncheckedCreateWithoutSessionInput[]
    connectOrCreate?: BlindDateMessageCreateOrConnectWithoutSessionInput | BlindDateMessageCreateOrConnectWithoutSessionInput[]
    createMany?: BlindDateMessageCreateManySessionInputEnvelope
    connect?: BlindDateMessageWhereUniqueInput | BlindDateMessageWhereUniqueInput[]
  }

  export type BlindDateParticipantUncheckedCreateNestedManyWithoutSessionInput = {
    create?: XOR<BlindDateParticipantCreateWithoutSessionInput, BlindDateParticipantUncheckedCreateWithoutSessionInput> | BlindDateParticipantCreateWithoutSessionInput[] | BlindDateParticipantUncheckedCreateWithoutSessionInput[]
    connectOrCreate?: BlindDateParticipantCreateOrConnectWithoutSessionInput | BlindDateParticipantCreateOrConnectWithoutSessionInput[]
    createMany?: BlindDateParticipantCreateManySessionInputEnvelope
    connect?: BlindDateParticipantWhereUniqueInput | BlindDateParticipantWhereUniqueInput[]
  }

  export type BlindDateMessageUncheckedCreateNestedManyWithoutSessionInput = {
    create?: XOR<BlindDateMessageCreateWithoutSessionInput, BlindDateMessageUncheckedCreateWithoutSessionInput> | BlindDateMessageCreateWithoutSessionInput[] | BlindDateMessageUncheckedCreateWithoutSessionInput[]
    connectOrCreate?: BlindDateMessageCreateOrConnectWithoutSessionInput | BlindDateMessageCreateOrConnectWithoutSessionInput[]
    createMany?: BlindDateMessageCreateManySessionInputEnvelope
    connect?: BlindDateMessageWhereUniqueInput | BlindDateMessageWhereUniqueInput[]
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type FloatFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type BlindDateParticipantUpdateManyWithoutSessionNestedInput = {
    create?: XOR<BlindDateParticipantCreateWithoutSessionInput, BlindDateParticipantUncheckedCreateWithoutSessionInput> | BlindDateParticipantCreateWithoutSessionInput[] | BlindDateParticipantUncheckedCreateWithoutSessionInput[]
    connectOrCreate?: BlindDateParticipantCreateOrConnectWithoutSessionInput | BlindDateParticipantCreateOrConnectWithoutSessionInput[]
    upsert?: BlindDateParticipantUpsertWithWhereUniqueWithoutSessionInput | BlindDateParticipantUpsertWithWhereUniqueWithoutSessionInput[]
    createMany?: BlindDateParticipantCreateManySessionInputEnvelope
    set?: BlindDateParticipantWhereUniqueInput | BlindDateParticipantWhereUniqueInput[]
    disconnect?: BlindDateParticipantWhereUniqueInput | BlindDateParticipantWhereUniqueInput[]
    delete?: BlindDateParticipantWhereUniqueInput | BlindDateParticipantWhereUniqueInput[]
    connect?: BlindDateParticipantWhereUniqueInput | BlindDateParticipantWhereUniqueInput[]
    update?: BlindDateParticipantUpdateWithWhereUniqueWithoutSessionInput | BlindDateParticipantUpdateWithWhereUniqueWithoutSessionInput[]
    updateMany?: BlindDateParticipantUpdateManyWithWhereWithoutSessionInput | BlindDateParticipantUpdateManyWithWhereWithoutSessionInput[]
    deleteMany?: BlindDateParticipantScalarWhereInput | BlindDateParticipantScalarWhereInput[]
  }

  export type BlindDateMessageUpdateManyWithoutSessionNestedInput = {
    create?: XOR<BlindDateMessageCreateWithoutSessionInput, BlindDateMessageUncheckedCreateWithoutSessionInput> | BlindDateMessageCreateWithoutSessionInput[] | BlindDateMessageUncheckedCreateWithoutSessionInput[]
    connectOrCreate?: BlindDateMessageCreateOrConnectWithoutSessionInput | BlindDateMessageCreateOrConnectWithoutSessionInput[]
    upsert?: BlindDateMessageUpsertWithWhereUniqueWithoutSessionInput | BlindDateMessageUpsertWithWhereUniqueWithoutSessionInput[]
    createMany?: BlindDateMessageCreateManySessionInputEnvelope
    set?: BlindDateMessageWhereUniqueInput | BlindDateMessageWhereUniqueInput[]
    disconnect?: BlindDateMessageWhereUniqueInput | BlindDateMessageWhereUniqueInput[]
    delete?: BlindDateMessageWhereUniqueInput | BlindDateMessageWhereUniqueInput[]
    connect?: BlindDateMessageWhereUniqueInput | BlindDateMessageWhereUniqueInput[]
    update?: BlindDateMessageUpdateWithWhereUniqueWithoutSessionInput | BlindDateMessageUpdateWithWhereUniqueWithoutSessionInput[]
    updateMany?: BlindDateMessageUpdateManyWithWhereWithoutSessionInput | BlindDateMessageUpdateManyWithWhereWithoutSessionInput[]
    deleteMany?: BlindDateMessageScalarWhereInput | BlindDateMessageScalarWhereInput[]
  }

  export type BlindDateParticipantUncheckedUpdateManyWithoutSessionNestedInput = {
    create?: XOR<BlindDateParticipantCreateWithoutSessionInput, BlindDateParticipantUncheckedCreateWithoutSessionInput> | BlindDateParticipantCreateWithoutSessionInput[] | BlindDateParticipantUncheckedCreateWithoutSessionInput[]
    connectOrCreate?: BlindDateParticipantCreateOrConnectWithoutSessionInput | BlindDateParticipantCreateOrConnectWithoutSessionInput[]
    upsert?: BlindDateParticipantUpsertWithWhereUniqueWithoutSessionInput | BlindDateParticipantUpsertWithWhereUniqueWithoutSessionInput[]
    createMany?: BlindDateParticipantCreateManySessionInputEnvelope
    set?: BlindDateParticipantWhereUniqueInput | BlindDateParticipantWhereUniqueInput[]
    disconnect?: BlindDateParticipantWhereUniqueInput | BlindDateParticipantWhereUniqueInput[]
    delete?: BlindDateParticipantWhereUniqueInput | BlindDateParticipantWhereUniqueInput[]
    connect?: BlindDateParticipantWhereUniqueInput | BlindDateParticipantWhereUniqueInput[]
    update?: BlindDateParticipantUpdateWithWhereUniqueWithoutSessionInput | BlindDateParticipantUpdateWithWhereUniqueWithoutSessionInput[]
    updateMany?: BlindDateParticipantUpdateManyWithWhereWithoutSessionInput | BlindDateParticipantUpdateManyWithWhereWithoutSessionInput[]
    deleteMany?: BlindDateParticipantScalarWhereInput | BlindDateParticipantScalarWhereInput[]
  }

  export type BlindDateMessageUncheckedUpdateManyWithoutSessionNestedInput = {
    create?: XOR<BlindDateMessageCreateWithoutSessionInput, BlindDateMessageUncheckedCreateWithoutSessionInput> | BlindDateMessageCreateWithoutSessionInput[] | BlindDateMessageUncheckedCreateWithoutSessionInput[]
    connectOrCreate?: BlindDateMessageCreateOrConnectWithoutSessionInput | BlindDateMessageCreateOrConnectWithoutSessionInput[]
    upsert?: BlindDateMessageUpsertWithWhereUniqueWithoutSessionInput | BlindDateMessageUpsertWithWhereUniqueWithoutSessionInput[]
    createMany?: BlindDateMessageCreateManySessionInputEnvelope
    set?: BlindDateMessageWhereUniqueInput | BlindDateMessageWhereUniqueInput[]
    disconnect?: BlindDateMessageWhereUniqueInput | BlindDateMessageWhereUniqueInput[]
    delete?: BlindDateMessageWhereUniqueInput | BlindDateMessageWhereUniqueInput[]
    connect?: BlindDateMessageWhereUniqueInput | BlindDateMessageWhereUniqueInput[]
    update?: BlindDateMessageUpdateWithWhereUniqueWithoutSessionInput | BlindDateMessageUpdateWithWhereUniqueWithoutSessionInput[]
    updateMany?: BlindDateMessageUpdateManyWithWhereWithoutSessionInput | BlindDateMessageUpdateManyWithWhereWithoutSessionInput[]
    deleteMany?: BlindDateMessageScalarWhereInput | BlindDateMessageScalarWhereInput[]
  }

  export type BlindDateSessionCreateNestedOneWithoutParticipantsInput = {
    create?: XOR<BlindDateSessionCreateWithoutParticipantsInput, BlindDateSessionUncheckedCreateWithoutParticipantsInput>
    connectOrCreate?: BlindDateSessionCreateOrConnectWithoutParticipantsInput
    connect?: BlindDateSessionWhereUniqueInput
  }

  export type BoolFieldUpdateOperationsInput = {
    set?: boolean
  }

  export type BlindDateSessionUpdateOneRequiredWithoutParticipantsNestedInput = {
    create?: XOR<BlindDateSessionCreateWithoutParticipantsInput, BlindDateSessionUncheckedCreateWithoutParticipantsInput>
    connectOrCreate?: BlindDateSessionCreateOrConnectWithoutParticipantsInput
    upsert?: BlindDateSessionUpsertWithoutParticipantsInput
    connect?: BlindDateSessionWhereUniqueInput
    update?: XOR<XOR<BlindDateSessionUpdateToOneWithWhereWithoutParticipantsInput, BlindDateSessionUpdateWithoutParticipantsInput>, BlindDateSessionUncheckedUpdateWithoutParticipantsInput>
  }

  export type BlindDateSessionCreateNestedOneWithoutMessagesInput = {
    create?: XOR<BlindDateSessionCreateWithoutMessagesInput, BlindDateSessionUncheckedCreateWithoutMessagesInput>
    connectOrCreate?: BlindDateSessionCreateOrConnectWithoutMessagesInput
    connect?: BlindDateSessionWhereUniqueInput
  }

  export type BlindDateSessionUpdateOneRequiredWithoutMessagesNestedInput = {
    create?: XOR<BlindDateSessionCreateWithoutMessagesInput, BlindDateSessionUncheckedCreateWithoutMessagesInput>
    connectOrCreate?: BlindDateSessionCreateOrConnectWithoutMessagesInput
    upsert?: BlindDateSessionUpsertWithoutMessagesInput
    connect?: BlindDateSessionWhereUniqueInput
    update?: XOR<XOR<BlindDateSessionUpdateToOneWithWhereWithoutMessagesInput, BlindDateSessionUpdateWithoutMessagesInput>, BlindDateSessionUncheckedUpdateWithoutMessagesInput>
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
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

  export type NestedFloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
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

  export type NestedFloatWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedFloatFilter<$PrismaModel>
    _min?: NestedFloatFilter<$PrismaModel>
    _max?: NestedFloatFilter<$PrismaModel>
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

  export type NestedBoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type NestedBoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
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

  export type BlindDateParticipantCreateWithoutSessionInput = {
    userId: string
    revealed?: boolean
    joinedAt?: Date | string
  }

  export type BlindDateParticipantUncheckedCreateWithoutSessionInput = {
    userId: string
    revealed?: boolean
    joinedAt?: Date | string
  }

  export type BlindDateParticipantCreateOrConnectWithoutSessionInput = {
    where: BlindDateParticipantWhereUniqueInput
    create: XOR<BlindDateParticipantCreateWithoutSessionInput, BlindDateParticipantUncheckedCreateWithoutSessionInput>
  }

  export type BlindDateParticipantCreateManySessionInputEnvelope = {
    data: BlindDateParticipantCreateManySessionInput | BlindDateParticipantCreateManySessionInput[]
    skipDuplicates?: boolean
  }

  export type BlindDateMessageCreateWithoutSessionInput = {
    id?: string
    senderId: string
    body: string
    createdAt?: Date | string
  }

  export type BlindDateMessageUncheckedCreateWithoutSessionInput = {
    id?: string
    senderId: string
    body: string
    createdAt?: Date | string
  }

  export type BlindDateMessageCreateOrConnectWithoutSessionInput = {
    where: BlindDateMessageWhereUniqueInput
    create: XOR<BlindDateMessageCreateWithoutSessionInput, BlindDateMessageUncheckedCreateWithoutSessionInput>
  }

  export type BlindDateMessageCreateManySessionInputEnvelope = {
    data: BlindDateMessageCreateManySessionInput | BlindDateMessageCreateManySessionInput[]
    skipDuplicates?: boolean
  }

  export type BlindDateParticipantUpsertWithWhereUniqueWithoutSessionInput = {
    where: BlindDateParticipantWhereUniqueInput
    update: XOR<BlindDateParticipantUpdateWithoutSessionInput, BlindDateParticipantUncheckedUpdateWithoutSessionInput>
    create: XOR<BlindDateParticipantCreateWithoutSessionInput, BlindDateParticipantUncheckedCreateWithoutSessionInput>
  }

  export type BlindDateParticipantUpdateWithWhereUniqueWithoutSessionInput = {
    where: BlindDateParticipantWhereUniqueInput
    data: XOR<BlindDateParticipantUpdateWithoutSessionInput, BlindDateParticipantUncheckedUpdateWithoutSessionInput>
  }

  export type BlindDateParticipantUpdateManyWithWhereWithoutSessionInput = {
    where: BlindDateParticipantScalarWhereInput
    data: XOR<BlindDateParticipantUpdateManyMutationInput, BlindDateParticipantUncheckedUpdateManyWithoutSessionInput>
  }

  export type BlindDateParticipantScalarWhereInput = {
    AND?: BlindDateParticipantScalarWhereInput | BlindDateParticipantScalarWhereInput[]
    OR?: BlindDateParticipantScalarWhereInput[]
    NOT?: BlindDateParticipantScalarWhereInput | BlindDateParticipantScalarWhereInput[]
    sessionId?: UuidFilter<"BlindDateParticipant"> | string
    userId?: UuidFilter<"BlindDateParticipant"> | string
    revealed?: BoolFilter<"BlindDateParticipant"> | boolean
    joinedAt?: DateTimeFilter<"BlindDateParticipant"> | Date | string
  }

  export type BlindDateMessageUpsertWithWhereUniqueWithoutSessionInput = {
    where: BlindDateMessageWhereUniqueInput
    update: XOR<BlindDateMessageUpdateWithoutSessionInput, BlindDateMessageUncheckedUpdateWithoutSessionInput>
    create: XOR<BlindDateMessageCreateWithoutSessionInput, BlindDateMessageUncheckedCreateWithoutSessionInput>
  }

  export type BlindDateMessageUpdateWithWhereUniqueWithoutSessionInput = {
    where: BlindDateMessageWhereUniqueInput
    data: XOR<BlindDateMessageUpdateWithoutSessionInput, BlindDateMessageUncheckedUpdateWithoutSessionInput>
  }

  export type BlindDateMessageUpdateManyWithWhereWithoutSessionInput = {
    where: BlindDateMessageScalarWhereInput
    data: XOR<BlindDateMessageUpdateManyMutationInput, BlindDateMessageUncheckedUpdateManyWithoutSessionInput>
  }

  export type BlindDateMessageScalarWhereInput = {
    AND?: BlindDateMessageScalarWhereInput | BlindDateMessageScalarWhereInput[]
    OR?: BlindDateMessageScalarWhereInput[]
    NOT?: BlindDateMessageScalarWhereInput | BlindDateMessageScalarWhereInput[]
    id?: UuidFilter<"BlindDateMessage"> | string
    sessionId?: UuidFilter<"BlindDateMessage"> | string
    senderId?: UuidFilter<"BlindDateMessage"> | string
    body?: StringFilter<"BlindDateMessage"> | string
    createdAt?: DateTimeFilter<"BlindDateMessage"> | Date | string
  }

  export type BlindDateSessionCreateWithoutParticipantsInput = {
    id?: string
    status?: string
    compatibilityScore?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    messages?: BlindDateMessageCreateNestedManyWithoutSessionInput
  }

  export type BlindDateSessionUncheckedCreateWithoutParticipantsInput = {
    id?: string
    status?: string
    compatibilityScore?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    messages?: BlindDateMessageUncheckedCreateNestedManyWithoutSessionInput
  }

  export type BlindDateSessionCreateOrConnectWithoutParticipantsInput = {
    where: BlindDateSessionWhereUniqueInput
    create: XOR<BlindDateSessionCreateWithoutParticipantsInput, BlindDateSessionUncheckedCreateWithoutParticipantsInput>
  }

  export type BlindDateSessionUpsertWithoutParticipantsInput = {
    update: XOR<BlindDateSessionUpdateWithoutParticipantsInput, BlindDateSessionUncheckedUpdateWithoutParticipantsInput>
    create: XOR<BlindDateSessionCreateWithoutParticipantsInput, BlindDateSessionUncheckedCreateWithoutParticipantsInput>
    where?: BlindDateSessionWhereInput
  }

  export type BlindDateSessionUpdateToOneWithWhereWithoutParticipantsInput = {
    where?: BlindDateSessionWhereInput
    data: XOR<BlindDateSessionUpdateWithoutParticipantsInput, BlindDateSessionUncheckedUpdateWithoutParticipantsInput>
  }

  export type BlindDateSessionUpdateWithoutParticipantsInput = {
    id?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    compatibilityScore?: FloatFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    messages?: BlindDateMessageUpdateManyWithoutSessionNestedInput
  }

  export type BlindDateSessionUncheckedUpdateWithoutParticipantsInput = {
    id?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    compatibilityScore?: FloatFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    messages?: BlindDateMessageUncheckedUpdateManyWithoutSessionNestedInput
  }

  export type BlindDateSessionCreateWithoutMessagesInput = {
    id?: string
    status?: string
    compatibilityScore?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    participants?: BlindDateParticipantCreateNestedManyWithoutSessionInput
  }

  export type BlindDateSessionUncheckedCreateWithoutMessagesInput = {
    id?: string
    status?: string
    compatibilityScore?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    participants?: BlindDateParticipantUncheckedCreateNestedManyWithoutSessionInput
  }

  export type BlindDateSessionCreateOrConnectWithoutMessagesInput = {
    where: BlindDateSessionWhereUniqueInput
    create: XOR<BlindDateSessionCreateWithoutMessagesInput, BlindDateSessionUncheckedCreateWithoutMessagesInput>
  }

  export type BlindDateSessionUpsertWithoutMessagesInput = {
    update: XOR<BlindDateSessionUpdateWithoutMessagesInput, BlindDateSessionUncheckedUpdateWithoutMessagesInput>
    create: XOR<BlindDateSessionCreateWithoutMessagesInput, BlindDateSessionUncheckedCreateWithoutMessagesInput>
    where?: BlindDateSessionWhereInput
  }

  export type BlindDateSessionUpdateToOneWithWhereWithoutMessagesInput = {
    where?: BlindDateSessionWhereInput
    data: XOR<BlindDateSessionUpdateWithoutMessagesInput, BlindDateSessionUncheckedUpdateWithoutMessagesInput>
  }

  export type BlindDateSessionUpdateWithoutMessagesInput = {
    id?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    compatibilityScore?: FloatFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    participants?: BlindDateParticipantUpdateManyWithoutSessionNestedInput
  }

  export type BlindDateSessionUncheckedUpdateWithoutMessagesInput = {
    id?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    compatibilityScore?: FloatFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    participants?: BlindDateParticipantUncheckedUpdateManyWithoutSessionNestedInput
  }

  export type BlindDateParticipantCreateManySessionInput = {
    userId: string
    revealed?: boolean
    joinedAt?: Date | string
  }

  export type BlindDateMessageCreateManySessionInput = {
    id?: string
    senderId: string
    body: string
    createdAt?: Date | string
  }

  export type BlindDateParticipantUpdateWithoutSessionInput = {
    userId?: StringFieldUpdateOperationsInput | string
    revealed?: BoolFieldUpdateOperationsInput | boolean
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BlindDateParticipantUncheckedUpdateWithoutSessionInput = {
    userId?: StringFieldUpdateOperationsInput | string
    revealed?: BoolFieldUpdateOperationsInput | boolean
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BlindDateParticipantUncheckedUpdateManyWithoutSessionInput = {
    userId?: StringFieldUpdateOperationsInput | string
    revealed?: BoolFieldUpdateOperationsInput | boolean
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BlindDateMessageUpdateWithoutSessionInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BlindDateMessageUncheckedUpdateWithoutSessionInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type BlindDateMessageUncheckedUpdateManyWithoutSessionInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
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