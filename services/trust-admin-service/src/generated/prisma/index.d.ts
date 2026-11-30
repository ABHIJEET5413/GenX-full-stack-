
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
 * Model SafetyReport
 * 
 */
export type SafetyReport = $Result.DefaultSelection<Prisma.$SafetyReportPayload>
/**
 * Model SafetyAppeal
 * 
 */
export type SafetyAppeal = $Result.DefaultSelection<Prisma.$SafetyAppealPayload>
/**
 * Model PrivacySettings
 * 
 */
export type PrivacySettings = $Result.DefaultSelection<Prisma.$PrivacySettingsPayload>
/**
 * Model DataRightSaga
 * 
 */
export type DataRightSaga = $Result.DefaultSelection<Prisma.$DataRightSagaPayload>
/**
 * Model AdminAuditLog
 * 
 */
export type AdminAuditLog = $Result.DefaultSelection<Prisma.$AdminAuditLogPayload>
/**
 * Model TrustOperation
 * 
 */
export type TrustOperation = $Result.DefaultSelection<Prisma.$TrustOperationPayload>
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
 * // Fetch zero or more SafetyReports
 * const safetyReports = await prisma.safetyReport.findMany()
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
   * // Fetch zero or more SafetyReports
   * const safetyReports = await prisma.safetyReport.findMany()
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
   * `prisma.safetyReport`: Exposes CRUD operations for the **SafetyReport** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more SafetyReports
    * const safetyReports = await prisma.safetyReport.findMany()
    * ```
    */
  get safetyReport(): Prisma.SafetyReportDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.safetyAppeal`: Exposes CRUD operations for the **SafetyAppeal** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more SafetyAppeals
    * const safetyAppeals = await prisma.safetyAppeal.findMany()
    * ```
    */
  get safetyAppeal(): Prisma.SafetyAppealDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.privacySettings`: Exposes CRUD operations for the **PrivacySettings** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more PrivacySettings
    * const privacySettings = await prisma.privacySettings.findMany()
    * ```
    */
  get privacySettings(): Prisma.PrivacySettingsDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.dataRightSaga`: Exposes CRUD operations for the **DataRightSaga** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more DataRightSagas
    * const dataRightSagas = await prisma.dataRightSaga.findMany()
    * ```
    */
  get dataRightSaga(): Prisma.DataRightSagaDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.adminAuditLog`: Exposes CRUD operations for the **AdminAuditLog** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more AdminAuditLogs
    * const adminAuditLogs = await prisma.adminAuditLog.findMany()
    * ```
    */
  get adminAuditLog(): Prisma.AdminAuditLogDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.trustOperation`: Exposes CRUD operations for the **TrustOperation** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more TrustOperations
    * const trustOperations = await prisma.trustOperation.findMany()
    * ```
    */
  get trustOperation(): Prisma.TrustOperationDelegate<ExtArgs, ClientOptions>;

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
    SafetyReport: 'SafetyReport',
    SafetyAppeal: 'SafetyAppeal',
    PrivacySettings: 'PrivacySettings',
    DataRightSaga: 'DataRightSaga',
    AdminAuditLog: 'AdminAuditLog',
    TrustOperation: 'TrustOperation',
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
      modelProps: "safetyReport" | "safetyAppeal" | "privacySettings" | "dataRightSaga" | "adminAuditLog" | "trustOperation" | "outboxEvent"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      SafetyReport: {
        payload: Prisma.$SafetyReportPayload<ExtArgs>
        fields: Prisma.SafetyReportFieldRefs
        operations: {
          findUnique: {
            args: Prisma.SafetyReportFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyReportPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.SafetyReportFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyReportPayload>
          }
          findFirst: {
            args: Prisma.SafetyReportFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyReportPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.SafetyReportFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyReportPayload>
          }
          findMany: {
            args: Prisma.SafetyReportFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyReportPayload>[]
          }
          create: {
            args: Prisma.SafetyReportCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyReportPayload>
          }
          createMany: {
            args: Prisma.SafetyReportCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.SafetyReportCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyReportPayload>[]
          }
          delete: {
            args: Prisma.SafetyReportDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyReportPayload>
          }
          update: {
            args: Prisma.SafetyReportUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyReportPayload>
          }
          deleteMany: {
            args: Prisma.SafetyReportDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.SafetyReportUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.SafetyReportUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyReportPayload>[]
          }
          upsert: {
            args: Prisma.SafetyReportUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyReportPayload>
          }
          aggregate: {
            args: Prisma.SafetyReportAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateSafetyReport>
          }
          groupBy: {
            args: Prisma.SafetyReportGroupByArgs<ExtArgs>
            result: $Utils.Optional<SafetyReportGroupByOutputType>[]
          }
          count: {
            args: Prisma.SafetyReportCountArgs<ExtArgs>
            result: $Utils.Optional<SafetyReportCountAggregateOutputType> | number
          }
        }
      }
      SafetyAppeal: {
        payload: Prisma.$SafetyAppealPayload<ExtArgs>
        fields: Prisma.SafetyAppealFieldRefs
        operations: {
          findUnique: {
            args: Prisma.SafetyAppealFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyAppealPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.SafetyAppealFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyAppealPayload>
          }
          findFirst: {
            args: Prisma.SafetyAppealFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyAppealPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.SafetyAppealFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyAppealPayload>
          }
          findMany: {
            args: Prisma.SafetyAppealFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyAppealPayload>[]
          }
          create: {
            args: Prisma.SafetyAppealCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyAppealPayload>
          }
          createMany: {
            args: Prisma.SafetyAppealCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.SafetyAppealCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyAppealPayload>[]
          }
          delete: {
            args: Prisma.SafetyAppealDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyAppealPayload>
          }
          update: {
            args: Prisma.SafetyAppealUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyAppealPayload>
          }
          deleteMany: {
            args: Prisma.SafetyAppealDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.SafetyAppealUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.SafetyAppealUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyAppealPayload>[]
          }
          upsert: {
            args: Prisma.SafetyAppealUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SafetyAppealPayload>
          }
          aggregate: {
            args: Prisma.SafetyAppealAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateSafetyAppeal>
          }
          groupBy: {
            args: Prisma.SafetyAppealGroupByArgs<ExtArgs>
            result: $Utils.Optional<SafetyAppealGroupByOutputType>[]
          }
          count: {
            args: Prisma.SafetyAppealCountArgs<ExtArgs>
            result: $Utils.Optional<SafetyAppealCountAggregateOutputType> | number
          }
        }
      }
      PrivacySettings: {
        payload: Prisma.$PrivacySettingsPayload<ExtArgs>
        fields: Prisma.PrivacySettingsFieldRefs
        operations: {
          findUnique: {
            args: Prisma.PrivacySettingsFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PrivacySettingsPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.PrivacySettingsFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PrivacySettingsPayload>
          }
          findFirst: {
            args: Prisma.PrivacySettingsFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PrivacySettingsPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.PrivacySettingsFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PrivacySettingsPayload>
          }
          findMany: {
            args: Prisma.PrivacySettingsFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PrivacySettingsPayload>[]
          }
          create: {
            args: Prisma.PrivacySettingsCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PrivacySettingsPayload>
          }
          createMany: {
            args: Prisma.PrivacySettingsCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.PrivacySettingsCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PrivacySettingsPayload>[]
          }
          delete: {
            args: Prisma.PrivacySettingsDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PrivacySettingsPayload>
          }
          update: {
            args: Prisma.PrivacySettingsUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PrivacySettingsPayload>
          }
          deleteMany: {
            args: Prisma.PrivacySettingsDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.PrivacySettingsUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.PrivacySettingsUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PrivacySettingsPayload>[]
          }
          upsert: {
            args: Prisma.PrivacySettingsUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PrivacySettingsPayload>
          }
          aggregate: {
            args: Prisma.PrivacySettingsAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregatePrivacySettings>
          }
          groupBy: {
            args: Prisma.PrivacySettingsGroupByArgs<ExtArgs>
            result: $Utils.Optional<PrivacySettingsGroupByOutputType>[]
          }
          count: {
            args: Prisma.PrivacySettingsCountArgs<ExtArgs>
            result: $Utils.Optional<PrivacySettingsCountAggregateOutputType> | number
          }
        }
      }
      DataRightSaga: {
        payload: Prisma.$DataRightSagaPayload<ExtArgs>
        fields: Prisma.DataRightSagaFieldRefs
        operations: {
          findUnique: {
            args: Prisma.DataRightSagaFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DataRightSagaPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.DataRightSagaFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DataRightSagaPayload>
          }
          findFirst: {
            args: Prisma.DataRightSagaFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DataRightSagaPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.DataRightSagaFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DataRightSagaPayload>
          }
          findMany: {
            args: Prisma.DataRightSagaFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DataRightSagaPayload>[]
          }
          create: {
            args: Prisma.DataRightSagaCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DataRightSagaPayload>
          }
          createMany: {
            args: Prisma.DataRightSagaCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.DataRightSagaCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DataRightSagaPayload>[]
          }
          delete: {
            args: Prisma.DataRightSagaDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DataRightSagaPayload>
          }
          update: {
            args: Prisma.DataRightSagaUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DataRightSagaPayload>
          }
          deleteMany: {
            args: Prisma.DataRightSagaDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.DataRightSagaUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.DataRightSagaUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DataRightSagaPayload>[]
          }
          upsert: {
            args: Prisma.DataRightSagaUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$DataRightSagaPayload>
          }
          aggregate: {
            args: Prisma.DataRightSagaAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateDataRightSaga>
          }
          groupBy: {
            args: Prisma.DataRightSagaGroupByArgs<ExtArgs>
            result: $Utils.Optional<DataRightSagaGroupByOutputType>[]
          }
          count: {
            args: Prisma.DataRightSagaCountArgs<ExtArgs>
            result: $Utils.Optional<DataRightSagaCountAggregateOutputType> | number
          }
        }
      }
      AdminAuditLog: {
        payload: Prisma.$AdminAuditLogPayload<ExtArgs>
        fields: Prisma.AdminAuditLogFieldRefs
        operations: {
          findUnique: {
            args: Prisma.AdminAuditLogFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AdminAuditLogPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.AdminAuditLogFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AdminAuditLogPayload>
          }
          findFirst: {
            args: Prisma.AdminAuditLogFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AdminAuditLogPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.AdminAuditLogFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AdminAuditLogPayload>
          }
          findMany: {
            args: Prisma.AdminAuditLogFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AdminAuditLogPayload>[]
          }
          create: {
            args: Prisma.AdminAuditLogCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AdminAuditLogPayload>
          }
          createMany: {
            args: Prisma.AdminAuditLogCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.AdminAuditLogCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AdminAuditLogPayload>[]
          }
          delete: {
            args: Prisma.AdminAuditLogDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AdminAuditLogPayload>
          }
          update: {
            args: Prisma.AdminAuditLogUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AdminAuditLogPayload>
          }
          deleteMany: {
            args: Prisma.AdminAuditLogDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.AdminAuditLogUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.AdminAuditLogUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AdminAuditLogPayload>[]
          }
          upsert: {
            args: Prisma.AdminAuditLogUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AdminAuditLogPayload>
          }
          aggregate: {
            args: Prisma.AdminAuditLogAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateAdminAuditLog>
          }
          groupBy: {
            args: Prisma.AdminAuditLogGroupByArgs<ExtArgs>
            result: $Utils.Optional<AdminAuditLogGroupByOutputType>[]
          }
          count: {
            args: Prisma.AdminAuditLogCountArgs<ExtArgs>
            result: $Utils.Optional<AdminAuditLogCountAggregateOutputType> | number
          }
        }
      }
      TrustOperation: {
        payload: Prisma.$TrustOperationPayload<ExtArgs>
        fields: Prisma.TrustOperationFieldRefs
        operations: {
          findUnique: {
            args: Prisma.TrustOperationFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TrustOperationPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.TrustOperationFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TrustOperationPayload>
          }
          findFirst: {
            args: Prisma.TrustOperationFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TrustOperationPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.TrustOperationFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TrustOperationPayload>
          }
          findMany: {
            args: Prisma.TrustOperationFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TrustOperationPayload>[]
          }
          create: {
            args: Prisma.TrustOperationCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TrustOperationPayload>
          }
          createMany: {
            args: Prisma.TrustOperationCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.TrustOperationCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TrustOperationPayload>[]
          }
          delete: {
            args: Prisma.TrustOperationDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TrustOperationPayload>
          }
          update: {
            args: Prisma.TrustOperationUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TrustOperationPayload>
          }
          deleteMany: {
            args: Prisma.TrustOperationDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.TrustOperationUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.TrustOperationUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TrustOperationPayload>[]
          }
          upsert: {
            args: Prisma.TrustOperationUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TrustOperationPayload>
          }
          aggregate: {
            args: Prisma.TrustOperationAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateTrustOperation>
          }
          groupBy: {
            args: Prisma.TrustOperationGroupByArgs<ExtArgs>
            result: $Utils.Optional<TrustOperationGroupByOutputType>[]
          }
          count: {
            args: Prisma.TrustOperationCountArgs<ExtArgs>
            result: $Utils.Optional<TrustOperationCountAggregateOutputType> | number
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
    safetyReport?: SafetyReportOmit
    safetyAppeal?: SafetyAppealOmit
    privacySettings?: PrivacySettingsOmit
    dataRightSaga?: DataRightSagaOmit
    adminAuditLog?: AdminAuditLogOmit
    trustOperation?: TrustOperationOmit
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
   * Count Type SafetyReportCountOutputType
   */

  export type SafetyReportCountOutputType = {
    appeals: number
  }

  export type SafetyReportCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    appeals?: boolean | SafetyReportCountOutputTypeCountAppealsArgs
  }

  // Custom InputTypes
  /**
   * SafetyReportCountOutputType without action
   */
  export type SafetyReportCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyReportCountOutputType
     */
    select?: SafetyReportCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * SafetyReportCountOutputType without action
   */
  export type SafetyReportCountOutputTypeCountAppealsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: SafetyAppealWhereInput
  }


  /**
   * Models
   */

  /**
   * Model SafetyReport
   */

  export type AggregateSafetyReport = {
    _count: SafetyReportCountAggregateOutputType | null
    _min: SafetyReportMinAggregateOutputType | null
    _max: SafetyReportMaxAggregateOutputType | null
  }

  export type SafetyReportMinAggregateOutputType = {
    id: string | null
    reporterId: string | null
    targetType: string | null
    targetId: string | null
    category: string | null
    details: string | null
    status: string | null
    reviewerId: string | null
    resolution: string | null
    createdAt: Date | null
    resolvedAt: Date | null
  }

  export type SafetyReportMaxAggregateOutputType = {
    id: string | null
    reporterId: string | null
    targetType: string | null
    targetId: string | null
    category: string | null
    details: string | null
    status: string | null
    reviewerId: string | null
    resolution: string | null
    createdAt: Date | null
    resolvedAt: Date | null
  }

  export type SafetyReportCountAggregateOutputType = {
    id: number
    reporterId: number
    targetType: number
    targetId: number
    category: number
    details: number
    status: number
    reviewerId: number
    resolution: number
    createdAt: number
    resolvedAt: number
    _all: number
  }


  export type SafetyReportMinAggregateInputType = {
    id?: true
    reporterId?: true
    targetType?: true
    targetId?: true
    category?: true
    details?: true
    status?: true
    reviewerId?: true
    resolution?: true
    createdAt?: true
    resolvedAt?: true
  }

  export type SafetyReportMaxAggregateInputType = {
    id?: true
    reporterId?: true
    targetType?: true
    targetId?: true
    category?: true
    details?: true
    status?: true
    reviewerId?: true
    resolution?: true
    createdAt?: true
    resolvedAt?: true
  }

  export type SafetyReportCountAggregateInputType = {
    id?: true
    reporterId?: true
    targetType?: true
    targetId?: true
    category?: true
    details?: true
    status?: true
    reviewerId?: true
    resolution?: true
    createdAt?: true
    resolvedAt?: true
    _all?: true
  }

  export type SafetyReportAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which SafetyReport to aggregate.
     */
    where?: SafetyReportWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SafetyReports to fetch.
     */
    orderBy?: SafetyReportOrderByWithRelationInput | SafetyReportOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: SafetyReportWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SafetyReports from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SafetyReports.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned SafetyReports
    **/
    _count?: true | SafetyReportCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: SafetyReportMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: SafetyReportMaxAggregateInputType
  }

  export type GetSafetyReportAggregateType<T extends SafetyReportAggregateArgs> = {
        [P in keyof T & keyof AggregateSafetyReport]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateSafetyReport[P]>
      : GetScalarType<T[P], AggregateSafetyReport[P]>
  }




  export type SafetyReportGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: SafetyReportWhereInput
    orderBy?: SafetyReportOrderByWithAggregationInput | SafetyReportOrderByWithAggregationInput[]
    by: SafetyReportScalarFieldEnum[] | SafetyReportScalarFieldEnum
    having?: SafetyReportScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: SafetyReportCountAggregateInputType | true
    _min?: SafetyReportMinAggregateInputType
    _max?: SafetyReportMaxAggregateInputType
  }

  export type SafetyReportGroupByOutputType = {
    id: string
    reporterId: string
    targetType: string
    targetId: string
    category: string
    details: string
    status: string
    reviewerId: string | null
    resolution: string | null
    createdAt: Date
    resolvedAt: Date | null
    _count: SafetyReportCountAggregateOutputType | null
    _min: SafetyReportMinAggregateOutputType | null
    _max: SafetyReportMaxAggregateOutputType | null
  }

  type GetSafetyReportGroupByPayload<T extends SafetyReportGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<SafetyReportGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof SafetyReportGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], SafetyReportGroupByOutputType[P]>
            : GetScalarType<T[P], SafetyReportGroupByOutputType[P]>
        }
      >
    >


  export type SafetyReportSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    reporterId?: boolean
    targetType?: boolean
    targetId?: boolean
    category?: boolean
    details?: boolean
    status?: boolean
    reviewerId?: boolean
    resolution?: boolean
    createdAt?: boolean
    resolvedAt?: boolean
    appeals?: boolean | SafetyReport$appealsArgs<ExtArgs>
    _count?: boolean | SafetyReportCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["safetyReport"]>

  export type SafetyReportSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    reporterId?: boolean
    targetType?: boolean
    targetId?: boolean
    category?: boolean
    details?: boolean
    status?: boolean
    reviewerId?: boolean
    resolution?: boolean
    createdAt?: boolean
    resolvedAt?: boolean
  }, ExtArgs["result"]["safetyReport"]>

  export type SafetyReportSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    reporterId?: boolean
    targetType?: boolean
    targetId?: boolean
    category?: boolean
    details?: boolean
    status?: boolean
    reviewerId?: boolean
    resolution?: boolean
    createdAt?: boolean
    resolvedAt?: boolean
  }, ExtArgs["result"]["safetyReport"]>

  export type SafetyReportSelectScalar = {
    id?: boolean
    reporterId?: boolean
    targetType?: boolean
    targetId?: boolean
    category?: boolean
    details?: boolean
    status?: boolean
    reviewerId?: boolean
    resolution?: boolean
    createdAt?: boolean
    resolvedAt?: boolean
  }

  export type SafetyReportOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "reporterId" | "targetType" | "targetId" | "category" | "details" | "status" | "reviewerId" | "resolution" | "createdAt" | "resolvedAt", ExtArgs["result"]["safetyReport"]>
  export type SafetyReportInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    appeals?: boolean | SafetyReport$appealsArgs<ExtArgs>
    _count?: boolean | SafetyReportCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type SafetyReportIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type SafetyReportIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $SafetyReportPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "SafetyReport"
    objects: {
      appeals: Prisma.$SafetyAppealPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      reporterId: string
      targetType: string
      targetId: string
      category: string
      details: string
      status: string
      reviewerId: string | null
      resolution: string | null
      createdAt: Date
      resolvedAt: Date | null
    }, ExtArgs["result"]["safetyReport"]>
    composites: {}
  }

  type SafetyReportGetPayload<S extends boolean | null | undefined | SafetyReportDefaultArgs> = $Result.GetResult<Prisma.$SafetyReportPayload, S>

  type SafetyReportCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<SafetyReportFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: SafetyReportCountAggregateInputType | true
    }

  export interface SafetyReportDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['SafetyReport'], meta: { name: 'SafetyReport' } }
    /**
     * Find zero or one SafetyReport that matches the filter.
     * @param {SafetyReportFindUniqueArgs} args - Arguments to find a SafetyReport
     * @example
     * // Get one SafetyReport
     * const safetyReport = await prisma.safetyReport.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends SafetyReportFindUniqueArgs>(args: SelectSubset<T, SafetyReportFindUniqueArgs<ExtArgs>>): Prisma__SafetyReportClient<$Result.GetResult<Prisma.$SafetyReportPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one SafetyReport that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {SafetyReportFindUniqueOrThrowArgs} args - Arguments to find a SafetyReport
     * @example
     * // Get one SafetyReport
     * const safetyReport = await prisma.safetyReport.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends SafetyReportFindUniqueOrThrowArgs>(args: SelectSubset<T, SafetyReportFindUniqueOrThrowArgs<ExtArgs>>): Prisma__SafetyReportClient<$Result.GetResult<Prisma.$SafetyReportPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first SafetyReport that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SafetyReportFindFirstArgs} args - Arguments to find a SafetyReport
     * @example
     * // Get one SafetyReport
     * const safetyReport = await prisma.safetyReport.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends SafetyReportFindFirstArgs>(args?: SelectSubset<T, SafetyReportFindFirstArgs<ExtArgs>>): Prisma__SafetyReportClient<$Result.GetResult<Prisma.$SafetyReportPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first SafetyReport that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SafetyReportFindFirstOrThrowArgs} args - Arguments to find a SafetyReport
     * @example
     * // Get one SafetyReport
     * const safetyReport = await prisma.safetyReport.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends SafetyReportFindFirstOrThrowArgs>(args?: SelectSubset<T, SafetyReportFindFirstOrThrowArgs<ExtArgs>>): Prisma__SafetyReportClient<$Result.GetResult<Prisma.$SafetyReportPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more SafetyReports that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SafetyReportFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all SafetyReports
     * const safetyReports = await prisma.safetyReport.findMany()
     * 
     * // Get first 10 SafetyReports
     * const safetyReports = await prisma.safetyReport.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const safetyReportWithIdOnly = await prisma.safetyReport.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends SafetyReportFindManyArgs>(args?: SelectSubset<T, SafetyReportFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SafetyReportPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a SafetyReport.
     * @param {SafetyReportCreateArgs} args - Arguments to create a SafetyReport.
     * @example
     * // Create one SafetyReport
     * const SafetyReport = await prisma.safetyReport.create({
     *   data: {
     *     // ... data to create a SafetyReport
     *   }
     * })
     * 
     */
    create<T extends SafetyReportCreateArgs>(args: SelectSubset<T, SafetyReportCreateArgs<ExtArgs>>): Prisma__SafetyReportClient<$Result.GetResult<Prisma.$SafetyReportPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many SafetyReports.
     * @param {SafetyReportCreateManyArgs} args - Arguments to create many SafetyReports.
     * @example
     * // Create many SafetyReports
     * const safetyReport = await prisma.safetyReport.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends SafetyReportCreateManyArgs>(args?: SelectSubset<T, SafetyReportCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many SafetyReports and returns the data saved in the database.
     * @param {SafetyReportCreateManyAndReturnArgs} args - Arguments to create many SafetyReports.
     * @example
     * // Create many SafetyReports
     * const safetyReport = await prisma.safetyReport.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many SafetyReports and only return the `id`
     * const safetyReportWithIdOnly = await prisma.safetyReport.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends SafetyReportCreateManyAndReturnArgs>(args?: SelectSubset<T, SafetyReportCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SafetyReportPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a SafetyReport.
     * @param {SafetyReportDeleteArgs} args - Arguments to delete one SafetyReport.
     * @example
     * // Delete one SafetyReport
     * const SafetyReport = await prisma.safetyReport.delete({
     *   where: {
     *     // ... filter to delete one SafetyReport
     *   }
     * })
     * 
     */
    delete<T extends SafetyReportDeleteArgs>(args: SelectSubset<T, SafetyReportDeleteArgs<ExtArgs>>): Prisma__SafetyReportClient<$Result.GetResult<Prisma.$SafetyReportPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one SafetyReport.
     * @param {SafetyReportUpdateArgs} args - Arguments to update one SafetyReport.
     * @example
     * // Update one SafetyReport
     * const safetyReport = await prisma.safetyReport.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends SafetyReportUpdateArgs>(args: SelectSubset<T, SafetyReportUpdateArgs<ExtArgs>>): Prisma__SafetyReportClient<$Result.GetResult<Prisma.$SafetyReportPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more SafetyReports.
     * @param {SafetyReportDeleteManyArgs} args - Arguments to filter SafetyReports to delete.
     * @example
     * // Delete a few SafetyReports
     * const { count } = await prisma.safetyReport.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends SafetyReportDeleteManyArgs>(args?: SelectSubset<T, SafetyReportDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more SafetyReports.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SafetyReportUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many SafetyReports
     * const safetyReport = await prisma.safetyReport.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends SafetyReportUpdateManyArgs>(args: SelectSubset<T, SafetyReportUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more SafetyReports and returns the data updated in the database.
     * @param {SafetyReportUpdateManyAndReturnArgs} args - Arguments to update many SafetyReports.
     * @example
     * // Update many SafetyReports
     * const safetyReport = await prisma.safetyReport.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more SafetyReports and only return the `id`
     * const safetyReportWithIdOnly = await prisma.safetyReport.updateManyAndReturn({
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
    updateManyAndReturn<T extends SafetyReportUpdateManyAndReturnArgs>(args: SelectSubset<T, SafetyReportUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SafetyReportPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one SafetyReport.
     * @param {SafetyReportUpsertArgs} args - Arguments to update or create a SafetyReport.
     * @example
     * // Update or create a SafetyReport
     * const safetyReport = await prisma.safetyReport.upsert({
     *   create: {
     *     // ... data to create a SafetyReport
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the SafetyReport we want to update
     *   }
     * })
     */
    upsert<T extends SafetyReportUpsertArgs>(args: SelectSubset<T, SafetyReportUpsertArgs<ExtArgs>>): Prisma__SafetyReportClient<$Result.GetResult<Prisma.$SafetyReportPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of SafetyReports.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SafetyReportCountArgs} args - Arguments to filter SafetyReports to count.
     * @example
     * // Count the number of SafetyReports
     * const count = await prisma.safetyReport.count({
     *   where: {
     *     // ... the filter for the SafetyReports we want to count
     *   }
     * })
    **/
    count<T extends SafetyReportCountArgs>(
      args?: Subset<T, SafetyReportCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], SafetyReportCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a SafetyReport.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SafetyReportAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends SafetyReportAggregateArgs>(args: Subset<T, SafetyReportAggregateArgs>): Prisma.PrismaPromise<GetSafetyReportAggregateType<T>>

    /**
     * Group by SafetyReport.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SafetyReportGroupByArgs} args - Group by arguments.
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
      T extends SafetyReportGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: SafetyReportGroupByArgs['orderBy'] }
        : { orderBy?: SafetyReportGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, SafetyReportGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetSafetyReportGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the SafetyReport model
   */
  readonly fields: SafetyReportFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for SafetyReport.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__SafetyReportClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    appeals<T extends SafetyReport$appealsArgs<ExtArgs> = {}>(args?: Subset<T, SafetyReport$appealsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SafetyAppealPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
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
   * Fields of the SafetyReport model
   */
  interface SafetyReportFieldRefs {
    readonly id: FieldRef<"SafetyReport", 'String'>
    readonly reporterId: FieldRef<"SafetyReport", 'String'>
    readonly targetType: FieldRef<"SafetyReport", 'String'>
    readonly targetId: FieldRef<"SafetyReport", 'String'>
    readonly category: FieldRef<"SafetyReport", 'String'>
    readonly details: FieldRef<"SafetyReport", 'String'>
    readonly status: FieldRef<"SafetyReport", 'String'>
    readonly reviewerId: FieldRef<"SafetyReport", 'String'>
    readonly resolution: FieldRef<"SafetyReport", 'String'>
    readonly createdAt: FieldRef<"SafetyReport", 'DateTime'>
    readonly resolvedAt: FieldRef<"SafetyReport", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * SafetyReport findUnique
   */
  export type SafetyReportFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyReport
     */
    select?: SafetyReportSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyReport
     */
    omit?: SafetyReportOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyReportInclude<ExtArgs> | null
    /**
     * Filter, which SafetyReport to fetch.
     */
    where: SafetyReportWhereUniqueInput
  }

  /**
   * SafetyReport findUniqueOrThrow
   */
  export type SafetyReportFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyReport
     */
    select?: SafetyReportSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyReport
     */
    omit?: SafetyReportOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyReportInclude<ExtArgs> | null
    /**
     * Filter, which SafetyReport to fetch.
     */
    where: SafetyReportWhereUniqueInput
  }

  /**
   * SafetyReport findFirst
   */
  export type SafetyReportFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyReport
     */
    select?: SafetyReportSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyReport
     */
    omit?: SafetyReportOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyReportInclude<ExtArgs> | null
    /**
     * Filter, which SafetyReport to fetch.
     */
    where?: SafetyReportWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SafetyReports to fetch.
     */
    orderBy?: SafetyReportOrderByWithRelationInput | SafetyReportOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for SafetyReports.
     */
    cursor?: SafetyReportWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SafetyReports from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SafetyReports.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of SafetyReports.
     */
    distinct?: SafetyReportScalarFieldEnum | SafetyReportScalarFieldEnum[]
  }

  /**
   * SafetyReport findFirstOrThrow
   */
  export type SafetyReportFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyReport
     */
    select?: SafetyReportSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyReport
     */
    omit?: SafetyReportOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyReportInclude<ExtArgs> | null
    /**
     * Filter, which SafetyReport to fetch.
     */
    where?: SafetyReportWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SafetyReports to fetch.
     */
    orderBy?: SafetyReportOrderByWithRelationInput | SafetyReportOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for SafetyReports.
     */
    cursor?: SafetyReportWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SafetyReports from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SafetyReports.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of SafetyReports.
     */
    distinct?: SafetyReportScalarFieldEnum | SafetyReportScalarFieldEnum[]
  }

  /**
   * SafetyReport findMany
   */
  export type SafetyReportFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyReport
     */
    select?: SafetyReportSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyReport
     */
    omit?: SafetyReportOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyReportInclude<ExtArgs> | null
    /**
     * Filter, which SafetyReports to fetch.
     */
    where?: SafetyReportWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SafetyReports to fetch.
     */
    orderBy?: SafetyReportOrderByWithRelationInput | SafetyReportOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing SafetyReports.
     */
    cursor?: SafetyReportWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SafetyReports from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SafetyReports.
     */
    skip?: number
    distinct?: SafetyReportScalarFieldEnum | SafetyReportScalarFieldEnum[]
  }

  /**
   * SafetyReport create
   */
  export type SafetyReportCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyReport
     */
    select?: SafetyReportSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyReport
     */
    omit?: SafetyReportOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyReportInclude<ExtArgs> | null
    /**
     * The data needed to create a SafetyReport.
     */
    data: XOR<SafetyReportCreateInput, SafetyReportUncheckedCreateInput>
  }

  /**
   * SafetyReport createMany
   */
  export type SafetyReportCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many SafetyReports.
     */
    data: SafetyReportCreateManyInput | SafetyReportCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * SafetyReport createManyAndReturn
   */
  export type SafetyReportCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyReport
     */
    select?: SafetyReportSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyReport
     */
    omit?: SafetyReportOmit<ExtArgs> | null
    /**
     * The data used to create many SafetyReports.
     */
    data: SafetyReportCreateManyInput | SafetyReportCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * SafetyReport update
   */
  export type SafetyReportUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyReport
     */
    select?: SafetyReportSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyReport
     */
    omit?: SafetyReportOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyReportInclude<ExtArgs> | null
    /**
     * The data needed to update a SafetyReport.
     */
    data: XOR<SafetyReportUpdateInput, SafetyReportUncheckedUpdateInput>
    /**
     * Choose, which SafetyReport to update.
     */
    where: SafetyReportWhereUniqueInput
  }

  /**
   * SafetyReport updateMany
   */
  export type SafetyReportUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update SafetyReports.
     */
    data: XOR<SafetyReportUpdateManyMutationInput, SafetyReportUncheckedUpdateManyInput>
    /**
     * Filter which SafetyReports to update
     */
    where?: SafetyReportWhereInput
    /**
     * Limit how many SafetyReports to update.
     */
    limit?: number
  }

  /**
   * SafetyReport updateManyAndReturn
   */
  export type SafetyReportUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyReport
     */
    select?: SafetyReportSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyReport
     */
    omit?: SafetyReportOmit<ExtArgs> | null
    /**
     * The data used to update SafetyReports.
     */
    data: XOR<SafetyReportUpdateManyMutationInput, SafetyReportUncheckedUpdateManyInput>
    /**
     * Filter which SafetyReports to update
     */
    where?: SafetyReportWhereInput
    /**
     * Limit how many SafetyReports to update.
     */
    limit?: number
  }

  /**
   * SafetyReport upsert
   */
  export type SafetyReportUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyReport
     */
    select?: SafetyReportSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyReport
     */
    omit?: SafetyReportOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyReportInclude<ExtArgs> | null
    /**
     * The filter to search for the SafetyReport to update in case it exists.
     */
    where: SafetyReportWhereUniqueInput
    /**
     * In case the SafetyReport found by the `where` argument doesn't exist, create a new SafetyReport with this data.
     */
    create: XOR<SafetyReportCreateInput, SafetyReportUncheckedCreateInput>
    /**
     * In case the SafetyReport was found with the provided `where` argument, update it with this data.
     */
    update: XOR<SafetyReportUpdateInput, SafetyReportUncheckedUpdateInput>
  }

  /**
   * SafetyReport delete
   */
  export type SafetyReportDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyReport
     */
    select?: SafetyReportSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyReport
     */
    omit?: SafetyReportOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyReportInclude<ExtArgs> | null
    /**
     * Filter which SafetyReport to delete.
     */
    where: SafetyReportWhereUniqueInput
  }

  /**
   * SafetyReport deleteMany
   */
  export type SafetyReportDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which SafetyReports to delete
     */
    where?: SafetyReportWhereInput
    /**
     * Limit how many SafetyReports to delete.
     */
    limit?: number
  }

  /**
   * SafetyReport.appeals
   */
  export type SafetyReport$appealsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyAppeal
     */
    select?: SafetyAppealSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyAppeal
     */
    omit?: SafetyAppealOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyAppealInclude<ExtArgs> | null
    where?: SafetyAppealWhereInput
    orderBy?: SafetyAppealOrderByWithRelationInput | SafetyAppealOrderByWithRelationInput[]
    cursor?: SafetyAppealWhereUniqueInput
    take?: number
    skip?: number
    distinct?: SafetyAppealScalarFieldEnum | SafetyAppealScalarFieldEnum[]
  }

  /**
   * SafetyReport without action
   */
  export type SafetyReportDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyReport
     */
    select?: SafetyReportSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyReport
     */
    omit?: SafetyReportOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyReportInclude<ExtArgs> | null
  }


  /**
   * Model SafetyAppeal
   */

  export type AggregateSafetyAppeal = {
    _count: SafetyAppealCountAggregateOutputType | null
    _min: SafetyAppealMinAggregateOutputType | null
    _max: SafetyAppealMaxAggregateOutputType | null
  }

  export type SafetyAppealMinAggregateOutputType = {
    id: string | null
    reportId: string | null
    userId: string | null
    statement: string | null
    status: string | null
    createdAt: Date | null
  }

  export type SafetyAppealMaxAggregateOutputType = {
    id: string | null
    reportId: string | null
    userId: string | null
    statement: string | null
    status: string | null
    createdAt: Date | null
  }

  export type SafetyAppealCountAggregateOutputType = {
    id: number
    reportId: number
    userId: number
    statement: number
    status: number
    createdAt: number
    _all: number
  }


  export type SafetyAppealMinAggregateInputType = {
    id?: true
    reportId?: true
    userId?: true
    statement?: true
    status?: true
    createdAt?: true
  }

  export type SafetyAppealMaxAggregateInputType = {
    id?: true
    reportId?: true
    userId?: true
    statement?: true
    status?: true
    createdAt?: true
  }

  export type SafetyAppealCountAggregateInputType = {
    id?: true
    reportId?: true
    userId?: true
    statement?: true
    status?: true
    createdAt?: true
    _all?: true
  }

  export type SafetyAppealAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which SafetyAppeal to aggregate.
     */
    where?: SafetyAppealWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SafetyAppeals to fetch.
     */
    orderBy?: SafetyAppealOrderByWithRelationInput | SafetyAppealOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: SafetyAppealWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SafetyAppeals from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SafetyAppeals.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned SafetyAppeals
    **/
    _count?: true | SafetyAppealCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: SafetyAppealMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: SafetyAppealMaxAggregateInputType
  }

  export type GetSafetyAppealAggregateType<T extends SafetyAppealAggregateArgs> = {
        [P in keyof T & keyof AggregateSafetyAppeal]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateSafetyAppeal[P]>
      : GetScalarType<T[P], AggregateSafetyAppeal[P]>
  }




  export type SafetyAppealGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: SafetyAppealWhereInput
    orderBy?: SafetyAppealOrderByWithAggregationInput | SafetyAppealOrderByWithAggregationInput[]
    by: SafetyAppealScalarFieldEnum[] | SafetyAppealScalarFieldEnum
    having?: SafetyAppealScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: SafetyAppealCountAggregateInputType | true
    _min?: SafetyAppealMinAggregateInputType
    _max?: SafetyAppealMaxAggregateInputType
  }

  export type SafetyAppealGroupByOutputType = {
    id: string
    reportId: string
    userId: string
    statement: string
    status: string
    createdAt: Date
    _count: SafetyAppealCountAggregateOutputType | null
    _min: SafetyAppealMinAggregateOutputType | null
    _max: SafetyAppealMaxAggregateOutputType | null
  }

  type GetSafetyAppealGroupByPayload<T extends SafetyAppealGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<SafetyAppealGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof SafetyAppealGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], SafetyAppealGroupByOutputType[P]>
            : GetScalarType<T[P], SafetyAppealGroupByOutputType[P]>
        }
      >
    >


  export type SafetyAppealSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    reportId?: boolean
    userId?: boolean
    statement?: boolean
    status?: boolean
    createdAt?: boolean
    report?: boolean | SafetyReportDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["safetyAppeal"]>

  export type SafetyAppealSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    reportId?: boolean
    userId?: boolean
    statement?: boolean
    status?: boolean
    createdAt?: boolean
    report?: boolean | SafetyReportDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["safetyAppeal"]>

  export type SafetyAppealSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    reportId?: boolean
    userId?: boolean
    statement?: boolean
    status?: boolean
    createdAt?: boolean
    report?: boolean | SafetyReportDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["safetyAppeal"]>

  export type SafetyAppealSelectScalar = {
    id?: boolean
    reportId?: boolean
    userId?: boolean
    statement?: boolean
    status?: boolean
    createdAt?: boolean
  }

  export type SafetyAppealOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "reportId" | "userId" | "statement" | "status" | "createdAt", ExtArgs["result"]["safetyAppeal"]>
  export type SafetyAppealInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    report?: boolean | SafetyReportDefaultArgs<ExtArgs>
  }
  export type SafetyAppealIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    report?: boolean | SafetyReportDefaultArgs<ExtArgs>
  }
  export type SafetyAppealIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    report?: boolean | SafetyReportDefaultArgs<ExtArgs>
  }

  export type $SafetyAppealPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "SafetyAppeal"
    objects: {
      report: Prisma.$SafetyReportPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      reportId: string
      userId: string
      statement: string
      status: string
      createdAt: Date
    }, ExtArgs["result"]["safetyAppeal"]>
    composites: {}
  }

  type SafetyAppealGetPayload<S extends boolean | null | undefined | SafetyAppealDefaultArgs> = $Result.GetResult<Prisma.$SafetyAppealPayload, S>

  type SafetyAppealCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<SafetyAppealFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: SafetyAppealCountAggregateInputType | true
    }

  export interface SafetyAppealDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['SafetyAppeal'], meta: { name: 'SafetyAppeal' } }
    /**
     * Find zero or one SafetyAppeal that matches the filter.
     * @param {SafetyAppealFindUniqueArgs} args - Arguments to find a SafetyAppeal
     * @example
     * // Get one SafetyAppeal
     * const safetyAppeal = await prisma.safetyAppeal.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends SafetyAppealFindUniqueArgs>(args: SelectSubset<T, SafetyAppealFindUniqueArgs<ExtArgs>>): Prisma__SafetyAppealClient<$Result.GetResult<Prisma.$SafetyAppealPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one SafetyAppeal that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {SafetyAppealFindUniqueOrThrowArgs} args - Arguments to find a SafetyAppeal
     * @example
     * // Get one SafetyAppeal
     * const safetyAppeal = await prisma.safetyAppeal.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends SafetyAppealFindUniqueOrThrowArgs>(args: SelectSubset<T, SafetyAppealFindUniqueOrThrowArgs<ExtArgs>>): Prisma__SafetyAppealClient<$Result.GetResult<Prisma.$SafetyAppealPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first SafetyAppeal that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SafetyAppealFindFirstArgs} args - Arguments to find a SafetyAppeal
     * @example
     * // Get one SafetyAppeal
     * const safetyAppeal = await prisma.safetyAppeal.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends SafetyAppealFindFirstArgs>(args?: SelectSubset<T, SafetyAppealFindFirstArgs<ExtArgs>>): Prisma__SafetyAppealClient<$Result.GetResult<Prisma.$SafetyAppealPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first SafetyAppeal that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SafetyAppealFindFirstOrThrowArgs} args - Arguments to find a SafetyAppeal
     * @example
     * // Get one SafetyAppeal
     * const safetyAppeal = await prisma.safetyAppeal.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends SafetyAppealFindFirstOrThrowArgs>(args?: SelectSubset<T, SafetyAppealFindFirstOrThrowArgs<ExtArgs>>): Prisma__SafetyAppealClient<$Result.GetResult<Prisma.$SafetyAppealPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more SafetyAppeals that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SafetyAppealFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all SafetyAppeals
     * const safetyAppeals = await prisma.safetyAppeal.findMany()
     * 
     * // Get first 10 SafetyAppeals
     * const safetyAppeals = await prisma.safetyAppeal.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const safetyAppealWithIdOnly = await prisma.safetyAppeal.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends SafetyAppealFindManyArgs>(args?: SelectSubset<T, SafetyAppealFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SafetyAppealPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a SafetyAppeal.
     * @param {SafetyAppealCreateArgs} args - Arguments to create a SafetyAppeal.
     * @example
     * // Create one SafetyAppeal
     * const SafetyAppeal = await prisma.safetyAppeal.create({
     *   data: {
     *     // ... data to create a SafetyAppeal
     *   }
     * })
     * 
     */
    create<T extends SafetyAppealCreateArgs>(args: SelectSubset<T, SafetyAppealCreateArgs<ExtArgs>>): Prisma__SafetyAppealClient<$Result.GetResult<Prisma.$SafetyAppealPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many SafetyAppeals.
     * @param {SafetyAppealCreateManyArgs} args - Arguments to create many SafetyAppeals.
     * @example
     * // Create many SafetyAppeals
     * const safetyAppeal = await prisma.safetyAppeal.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends SafetyAppealCreateManyArgs>(args?: SelectSubset<T, SafetyAppealCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many SafetyAppeals and returns the data saved in the database.
     * @param {SafetyAppealCreateManyAndReturnArgs} args - Arguments to create many SafetyAppeals.
     * @example
     * // Create many SafetyAppeals
     * const safetyAppeal = await prisma.safetyAppeal.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many SafetyAppeals and only return the `id`
     * const safetyAppealWithIdOnly = await prisma.safetyAppeal.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends SafetyAppealCreateManyAndReturnArgs>(args?: SelectSubset<T, SafetyAppealCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SafetyAppealPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a SafetyAppeal.
     * @param {SafetyAppealDeleteArgs} args - Arguments to delete one SafetyAppeal.
     * @example
     * // Delete one SafetyAppeal
     * const SafetyAppeal = await prisma.safetyAppeal.delete({
     *   where: {
     *     // ... filter to delete one SafetyAppeal
     *   }
     * })
     * 
     */
    delete<T extends SafetyAppealDeleteArgs>(args: SelectSubset<T, SafetyAppealDeleteArgs<ExtArgs>>): Prisma__SafetyAppealClient<$Result.GetResult<Prisma.$SafetyAppealPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one SafetyAppeal.
     * @param {SafetyAppealUpdateArgs} args - Arguments to update one SafetyAppeal.
     * @example
     * // Update one SafetyAppeal
     * const safetyAppeal = await prisma.safetyAppeal.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends SafetyAppealUpdateArgs>(args: SelectSubset<T, SafetyAppealUpdateArgs<ExtArgs>>): Prisma__SafetyAppealClient<$Result.GetResult<Prisma.$SafetyAppealPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more SafetyAppeals.
     * @param {SafetyAppealDeleteManyArgs} args - Arguments to filter SafetyAppeals to delete.
     * @example
     * // Delete a few SafetyAppeals
     * const { count } = await prisma.safetyAppeal.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends SafetyAppealDeleteManyArgs>(args?: SelectSubset<T, SafetyAppealDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more SafetyAppeals.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SafetyAppealUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many SafetyAppeals
     * const safetyAppeal = await prisma.safetyAppeal.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends SafetyAppealUpdateManyArgs>(args: SelectSubset<T, SafetyAppealUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more SafetyAppeals and returns the data updated in the database.
     * @param {SafetyAppealUpdateManyAndReturnArgs} args - Arguments to update many SafetyAppeals.
     * @example
     * // Update many SafetyAppeals
     * const safetyAppeal = await prisma.safetyAppeal.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more SafetyAppeals and only return the `id`
     * const safetyAppealWithIdOnly = await prisma.safetyAppeal.updateManyAndReturn({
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
    updateManyAndReturn<T extends SafetyAppealUpdateManyAndReturnArgs>(args: SelectSubset<T, SafetyAppealUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SafetyAppealPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one SafetyAppeal.
     * @param {SafetyAppealUpsertArgs} args - Arguments to update or create a SafetyAppeal.
     * @example
     * // Update or create a SafetyAppeal
     * const safetyAppeal = await prisma.safetyAppeal.upsert({
     *   create: {
     *     // ... data to create a SafetyAppeal
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the SafetyAppeal we want to update
     *   }
     * })
     */
    upsert<T extends SafetyAppealUpsertArgs>(args: SelectSubset<T, SafetyAppealUpsertArgs<ExtArgs>>): Prisma__SafetyAppealClient<$Result.GetResult<Prisma.$SafetyAppealPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of SafetyAppeals.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SafetyAppealCountArgs} args - Arguments to filter SafetyAppeals to count.
     * @example
     * // Count the number of SafetyAppeals
     * const count = await prisma.safetyAppeal.count({
     *   where: {
     *     // ... the filter for the SafetyAppeals we want to count
     *   }
     * })
    **/
    count<T extends SafetyAppealCountArgs>(
      args?: Subset<T, SafetyAppealCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], SafetyAppealCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a SafetyAppeal.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SafetyAppealAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends SafetyAppealAggregateArgs>(args: Subset<T, SafetyAppealAggregateArgs>): Prisma.PrismaPromise<GetSafetyAppealAggregateType<T>>

    /**
     * Group by SafetyAppeal.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SafetyAppealGroupByArgs} args - Group by arguments.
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
      T extends SafetyAppealGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: SafetyAppealGroupByArgs['orderBy'] }
        : { orderBy?: SafetyAppealGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, SafetyAppealGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetSafetyAppealGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the SafetyAppeal model
   */
  readonly fields: SafetyAppealFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for SafetyAppeal.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__SafetyAppealClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    report<T extends SafetyReportDefaultArgs<ExtArgs> = {}>(args?: Subset<T, SafetyReportDefaultArgs<ExtArgs>>): Prisma__SafetyReportClient<$Result.GetResult<Prisma.$SafetyReportPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the SafetyAppeal model
   */
  interface SafetyAppealFieldRefs {
    readonly id: FieldRef<"SafetyAppeal", 'String'>
    readonly reportId: FieldRef<"SafetyAppeal", 'String'>
    readonly userId: FieldRef<"SafetyAppeal", 'String'>
    readonly statement: FieldRef<"SafetyAppeal", 'String'>
    readonly status: FieldRef<"SafetyAppeal", 'String'>
    readonly createdAt: FieldRef<"SafetyAppeal", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * SafetyAppeal findUnique
   */
  export type SafetyAppealFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyAppeal
     */
    select?: SafetyAppealSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyAppeal
     */
    omit?: SafetyAppealOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyAppealInclude<ExtArgs> | null
    /**
     * Filter, which SafetyAppeal to fetch.
     */
    where: SafetyAppealWhereUniqueInput
  }

  /**
   * SafetyAppeal findUniqueOrThrow
   */
  export type SafetyAppealFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyAppeal
     */
    select?: SafetyAppealSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyAppeal
     */
    omit?: SafetyAppealOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyAppealInclude<ExtArgs> | null
    /**
     * Filter, which SafetyAppeal to fetch.
     */
    where: SafetyAppealWhereUniqueInput
  }

  /**
   * SafetyAppeal findFirst
   */
  export type SafetyAppealFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyAppeal
     */
    select?: SafetyAppealSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyAppeal
     */
    omit?: SafetyAppealOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyAppealInclude<ExtArgs> | null
    /**
     * Filter, which SafetyAppeal to fetch.
     */
    where?: SafetyAppealWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SafetyAppeals to fetch.
     */
    orderBy?: SafetyAppealOrderByWithRelationInput | SafetyAppealOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for SafetyAppeals.
     */
    cursor?: SafetyAppealWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SafetyAppeals from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SafetyAppeals.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of SafetyAppeals.
     */
    distinct?: SafetyAppealScalarFieldEnum | SafetyAppealScalarFieldEnum[]
  }

  /**
   * SafetyAppeal findFirstOrThrow
   */
  export type SafetyAppealFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyAppeal
     */
    select?: SafetyAppealSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyAppeal
     */
    omit?: SafetyAppealOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyAppealInclude<ExtArgs> | null
    /**
     * Filter, which SafetyAppeal to fetch.
     */
    where?: SafetyAppealWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SafetyAppeals to fetch.
     */
    orderBy?: SafetyAppealOrderByWithRelationInput | SafetyAppealOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for SafetyAppeals.
     */
    cursor?: SafetyAppealWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SafetyAppeals from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SafetyAppeals.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of SafetyAppeals.
     */
    distinct?: SafetyAppealScalarFieldEnum | SafetyAppealScalarFieldEnum[]
  }

  /**
   * SafetyAppeal findMany
   */
  export type SafetyAppealFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyAppeal
     */
    select?: SafetyAppealSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyAppeal
     */
    omit?: SafetyAppealOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyAppealInclude<ExtArgs> | null
    /**
     * Filter, which SafetyAppeals to fetch.
     */
    where?: SafetyAppealWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SafetyAppeals to fetch.
     */
    orderBy?: SafetyAppealOrderByWithRelationInput | SafetyAppealOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing SafetyAppeals.
     */
    cursor?: SafetyAppealWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SafetyAppeals from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SafetyAppeals.
     */
    skip?: number
    distinct?: SafetyAppealScalarFieldEnum | SafetyAppealScalarFieldEnum[]
  }

  /**
   * SafetyAppeal create
   */
  export type SafetyAppealCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyAppeal
     */
    select?: SafetyAppealSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyAppeal
     */
    omit?: SafetyAppealOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyAppealInclude<ExtArgs> | null
    /**
     * The data needed to create a SafetyAppeal.
     */
    data: XOR<SafetyAppealCreateInput, SafetyAppealUncheckedCreateInput>
  }

  /**
   * SafetyAppeal createMany
   */
  export type SafetyAppealCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many SafetyAppeals.
     */
    data: SafetyAppealCreateManyInput | SafetyAppealCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * SafetyAppeal createManyAndReturn
   */
  export type SafetyAppealCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyAppeal
     */
    select?: SafetyAppealSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyAppeal
     */
    omit?: SafetyAppealOmit<ExtArgs> | null
    /**
     * The data used to create many SafetyAppeals.
     */
    data: SafetyAppealCreateManyInput | SafetyAppealCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyAppealIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * SafetyAppeal update
   */
  export type SafetyAppealUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyAppeal
     */
    select?: SafetyAppealSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyAppeal
     */
    omit?: SafetyAppealOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyAppealInclude<ExtArgs> | null
    /**
     * The data needed to update a SafetyAppeal.
     */
    data: XOR<SafetyAppealUpdateInput, SafetyAppealUncheckedUpdateInput>
    /**
     * Choose, which SafetyAppeal to update.
     */
    where: SafetyAppealWhereUniqueInput
  }

  /**
   * SafetyAppeal updateMany
   */
  export type SafetyAppealUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update SafetyAppeals.
     */
    data: XOR<SafetyAppealUpdateManyMutationInput, SafetyAppealUncheckedUpdateManyInput>
    /**
     * Filter which SafetyAppeals to update
     */
    where?: SafetyAppealWhereInput
    /**
     * Limit how many SafetyAppeals to update.
     */
    limit?: number
  }

  /**
   * SafetyAppeal updateManyAndReturn
   */
  export type SafetyAppealUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyAppeal
     */
    select?: SafetyAppealSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyAppeal
     */
    omit?: SafetyAppealOmit<ExtArgs> | null
    /**
     * The data used to update SafetyAppeals.
     */
    data: XOR<SafetyAppealUpdateManyMutationInput, SafetyAppealUncheckedUpdateManyInput>
    /**
     * Filter which SafetyAppeals to update
     */
    where?: SafetyAppealWhereInput
    /**
     * Limit how many SafetyAppeals to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyAppealIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * SafetyAppeal upsert
   */
  export type SafetyAppealUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyAppeal
     */
    select?: SafetyAppealSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyAppeal
     */
    omit?: SafetyAppealOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyAppealInclude<ExtArgs> | null
    /**
     * The filter to search for the SafetyAppeal to update in case it exists.
     */
    where: SafetyAppealWhereUniqueInput
    /**
     * In case the SafetyAppeal found by the `where` argument doesn't exist, create a new SafetyAppeal with this data.
     */
    create: XOR<SafetyAppealCreateInput, SafetyAppealUncheckedCreateInput>
    /**
     * In case the SafetyAppeal was found with the provided `where` argument, update it with this data.
     */
    update: XOR<SafetyAppealUpdateInput, SafetyAppealUncheckedUpdateInput>
  }

  /**
   * SafetyAppeal delete
   */
  export type SafetyAppealDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyAppeal
     */
    select?: SafetyAppealSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyAppeal
     */
    omit?: SafetyAppealOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyAppealInclude<ExtArgs> | null
    /**
     * Filter which SafetyAppeal to delete.
     */
    where: SafetyAppealWhereUniqueInput
  }

  /**
   * SafetyAppeal deleteMany
   */
  export type SafetyAppealDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which SafetyAppeals to delete
     */
    where?: SafetyAppealWhereInput
    /**
     * Limit how many SafetyAppeals to delete.
     */
    limit?: number
  }

  /**
   * SafetyAppeal without action
   */
  export type SafetyAppealDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SafetyAppeal
     */
    select?: SafetyAppealSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SafetyAppeal
     */
    omit?: SafetyAppealOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SafetyAppealInclude<ExtArgs> | null
  }


  /**
   * Model PrivacySettings
   */

  export type AggregatePrivacySettings = {
    _count: PrivacySettingsCountAggregateOutputType | null
    _avg: PrivacySettingsAvgAggregateOutputType | null
    _sum: PrivacySettingsSumAggregateOutputType | null
    _min: PrivacySettingsMinAggregateOutputType | null
    _max: PrivacySettingsMaxAggregateOutputType | null
  }

  export type PrivacySettingsAvgAggregateOutputType = {
    ageYears: number | null
  }

  export type PrivacySettingsSumAggregateOutputType = {
    ageYears: number | null
  }

  export type PrivacySettingsMinAggregateOutputType = {
    userId: string | null
    ageYears: number | null
    isTeen: boolean | null
    privateAccount: boolean | null
    allowStrangerDms: boolean | null
    watchInvitePolicy: string | null
    personalizedAds: boolean | null
    sensitiveContentFilter: string | null
    updatedAt: Date | null
  }

  export type PrivacySettingsMaxAggregateOutputType = {
    userId: string | null
    ageYears: number | null
    isTeen: boolean | null
    privateAccount: boolean | null
    allowStrangerDms: boolean | null
    watchInvitePolicy: string | null
    personalizedAds: boolean | null
    sensitiveContentFilter: string | null
    updatedAt: Date | null
  }

  export type PrivacySettingsCountAggregateOutputType = {
    userId: number
    ageYears: number
    isTeen: number
    privateAccount: number
    allowStrangerDms: number
    watchInvitePolicy: number
    personalizedAds: number
    sensitiveContentFilter: number
    updatedAt: number
    _all: number
  }


  export type PrivacySettingsAvgAggregateInputType = {
    ageYears?: true
  }

  export type PrivacySettingsSumAggregateInputType = {
    ageYears?: true
  }

  export type PrivacySettingsMinAggregateInputType = {
    userId?: true
    ageYears?: true
    isTeen?: true
    privateAccount?: true
    allowStrangerDms?: true
    watchInvitePolicy?: true
    personalizedAds?: true
    sensitiveContentFilter?: true
    updatedAt?: true
  }

  export type PrivacySettingsMaxAggregateInputType = {
    userId?: true
    ageYears?: true
    isTeen?: true
    privateAccount?: true
    allowStrangerDms?: true
    watchInvitePolicy?: true
    personalizedAds?: true
    sensitiveContentFilter?: true
    updatedAt?: true
  }

  export type PrivacySettingsCountAggregateInputType = {
    userId?: true
    ageYears?: true
    isTeen?: true
    privateAccount?: true
    allowStrangerDms?: true
    watchInvitePolicy?: true
    personalizedAds?: true
    sensitiveContentFilter?: true
    updatedAt?: true
    _all?: true
  }

  export type PrivacySettingsAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PrivacySettings to aggregate.
     */
    where?: PrivacySettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PrivacySettings to fetch.
     */
    orderBy?: PrivacySettingsOrderByWithRelationInput | PrivacySettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: PrivacySettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PrivacySettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PrivacySettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned PrivacySettings
    **/
    _count?: true | PrivacySettingsCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: PrivacySettingsAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: PrivacySettingsSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: PrivacySettingsMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: PrivacySettingsMaxAggregateInputType
  }

  export type GetPrivacySettingsAggregateType<T extends PrivacySettingsAggregateArgs> = {
        [P in keyof T & keyof AggregatePrivacySettings]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregatePrivacySettings[P]>
      : GetScalarType<T[P], AggregatePrivacySettings[P]>
  }




  export type PrivacySettingsGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PrivacySettingsWhereInput
    orderBy?: PrivacySettingsOrderByWithAggregationInput | PrivacySettingsOrderByWithAggregationInput[]
    by: PrivacySettingsScalarFieldEnum[] | PrivacySettingsScalarFieldEnum
    having?: PrivacySettingsScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: PrivacySettingsCountAggregateInputType | true
    _avg?: PrivacySettingsAvgAggregateInputType
    _sum?: PrivacySettingsSumAggregateInputType
    _min?: PrivacySettingsMinAggregateInputType
    _max?: PrivacySettingsMaxAggregateInputType
  }

  export type PrivacySettingsGroupByOutputType = {
    userId: string
    ageYears: number
    isTeen: boolean
    privateAccount: boolean
    allowStrangerDms: boolean
    watchInvitePolicy: string
    personalizedAds: boolean
    sensitiveContentFilter: string
    updatedAt: Date
    _count: PrivacySettingsCountAggregateOutputType | null
    _avg: PrivacySettingsAvgAggregateOutputType | null
    _sum: PrivacySettingsSumAggregateOutputType | null
    _min: PrivacySettingsMinAggregateOutputType | null
    _max: PrivacySettingsMaxAggregateOutputType | null
  }

  type GetPrivacySettingsGroupByPayload<T extends PrivacySettingsGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<PrivacySettingsGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof PrivacySettingsGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], PrivacySettingsGroupByOutputType[P]>
            : GetScalarType<T[P], PrivacySettingsGroupByOutputType[P]>
        }
      >
    >


  export type PrivacySettingsSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    ageYears?: boolean
    isTeen?: boolean
    privateAccount?: boolean
    allowStrangerDms?: boolean
    watchInvitePolicy?: boolean
    personalizedAds?: boolean
    sensitiveContentFilter?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["privacySettings"]>

  export type PrivacySettingsSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    ageYears?: boolean
    isTeen?: boolean
    privateAccount?: boolean
    allowStrangerDms?: boolean
    watchInvitePolicy?: boolean
    personalizedAds?: boolean
    sensitiveContentFilter?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["privacySettings"]>

  export type PrivacySettingsSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    ageYears?: boolean
    isTeen?: boolean
    privateAccount?: boolean
    allowStrangerDms?: boolean
    watchInvitePolicy?: boolean
    personalizedAds?: boolean
    sensitiveContentFilter?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["privacySettings"]>

  export type PrivacySettingsSelectScalar = {
    userId?: boolean
    ageYears?: boolean
    isTeen?: boolean
    privateAccount?: boolean
    allowStrangerDms?: boolean
    watchInvitePolicy?: boolean
    personalizedAds?: boolean
    sensitiveContentFilter?: boolean
    updatedAt?: boolean
  }

  export type PrivacySettingsOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"userId" | "ageYears" | "isTeen" | "privateAccount" | "allowStrangerDms" | "watchInvitePolicy" | "personalizedAds" | "sensitiveContentFilter" | "updatedAt", ExtArgs["result"]["privacySettings"]>

  export type $PrivacySettingsPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "PrivacySettings"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      userId: string
      ageYears: number
      isTeen: boolean
      privateAccount: boolean
      allowStrangerDms: boolean
      watchInvitePolicy: string
      personalizedAds: boolean
      sensitiveContentFilter: string
      updatedAt: Date
    }, ExtArgs["result"]["privacySettings"]>
    composites: {}
  }

  type PrivacySettingsGetPayload<S extends boolean | null | undefined | PrivacySettingsDefaultArgs> = $Result.GetResult<Prisma.$PrivacySettingsPayload, S>

  type PrivacySettingsCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<PrivacySettingsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: PrivacySettingsCountAggregateInputType | true
    }

  export interface PrivacySettingsDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['PrivacySettings'], meta: { name: 'PrivacySettings' } }
    /**
     * Find zero or one PrivacySettings that matches the filter.
     * @param {PrivacySettingsFindUniqueArgs} args - Arguments to find a PrivacySettings
     * @example
     * // Get one PrivacySettings
     * const privacySettings = await prisma.privacySettings.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends PrivacySettingsFindUniqueArgs>(args: SelectSubset<T, PrivacySettingsFindUniqueArgs<ExtArgs>>): Prisma__PrivacySettingsClient<$Result.GetResult<Prisma.$PrivacySettingsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one PrivacySettings that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {PrivacySettingsFindUniqueOrThrowArgs} args - Arguments to find a PrivacySettings
     * @example
     * // Get one PrivacySettings
     * const privacySettings = await prisma.privacySettings.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends PrivacySettingsFindUniqueOrThrowArgs>(args: SelectSubset<T, PrivacySettingsFindUniqueOrThrowArgs<ExtArgs>>): Prisma__PrivacySettingsClient<$Result.GetResult<Prisma.$PrivacySettingsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PrivacySettings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PrivacySettingsFindFirstArgs} args - Arguments to find a PrivacySettings
     * @example
     * // Get one PrivacySettings
     * const privacySettings = await prisma.privacySettings.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends PrivacySettingsFindFirstArgs>(args?: SelectSubset<T, PrivacySettingsFindFirstArgs<ExtArgs>>): Prisma__PrivacySettingsClient<$Result.GetResult<Prisma.$PrivacySettingsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PrivacySettings that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PrivacySettingsFindFirstOrThrowArgs} args - Arguments to find a PrivacySettings
     * @example
     * // Get one PrivacySettings
     * const privacySettings = await prisma.privacySettings.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends PrivacySettingsFindFirstOrThrowArgs>(args?: SelectSubset<T, PrivacySettingsFindFirstOrThrowArgs<ExtArgs>>): Prisma__PrivacySettingsClient<$Result.GetResult<Prisma.$PrivacySettingsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more PrivacySettings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PrivacySettingsFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all PrivacySettings
     * const privacySettings = await prisma.privacySettings.findMany()
     * 
     * // Get first 10 PrivacySettings
     * const privacySettings = await prisma.privacySettings.findMany({ take: 10 })
     * 
     * // Only select the `userId`
     * const privacySettingsWithUserIdOnly = await prisma.privacySettings.findMany({ select: { userId: true } })
     * 
     */
    findMany<T extends PrivacySettingsFindManyArgs>(args?: SelectSubset<T, PrivacySettingsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PrivacySettingsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a PrivacySettings.
     * @param {PrivacySettingsCreateArgs} args - Arguments to create a PrivacySettings.
     * @example
     * // Create one PrivacySettings
     * const PrivacySettings = await prisma.privacySettings.create({
     *   data: {
     *     // ... data to create a PrivacySettings
     *   }
     * })
     * 
     */
    create<T extends PrivacySettingsCreateArgs>(args: SelectSubset<T, PrivacySettingsCreateArgs<ExtArgs>>): Prisma__PrivacySettingsClient<$Result.GetResult<Prisma.$PrivacySettingsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many PrivacySettings.
     * @param {PrivacySettingsCreateManyArgs} args - Arguments to create many PrivacySettings.
     * @example
     * // Create many PrivacySettings
     * const privacySettings = await prisma.privacySettings.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends PrivacySettingsCreateManyArgs>(args?: SelectSubset<T, PrivacySettingsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many PrivacySettings and returns the data saved in the database.
     * @param {PrivacySettingsCreateManyAndReturnArgs} args - Arguments to create many PrivacySettings.
     * @example
     * // Create many PrivacySettings
     * const privacySettings = await prisma.privacySettings.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many PrivacySettings and only return the `userId`
     * const privacySettingsWithUserIdOnly = await prisma.privacySettings.createManyAndReturn({
     *   select: { userId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends PrivacySettingsCreateManyAndReturnArgs>(args?: SelectSubset<T, PrivacySettingsCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PrivacySettingsPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a PrivacySettings.
     * @param {PrivacySettingsDeleteArgs} args - Arguments to delete one PrivacySettings.
     * @example
     * // Delete one PrivacySettings
     * const PrivacySettings = await prisma.privacySettings.delete({
     *   where: {
     *     // ... filter to delete one PrivacySettings
     *   }
     * })
     * 
     */
    delete<T extends PrivacySettingsDeleteArgs>(args: SelectSubset<T, PrivacySettingsDeleteArgs<ExtArgs>>): Prisma__PrivacySettingsClient<$Result.GetResult<Prisma.$PrivacySettingsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one PrivacySettings.
     * @param {PrivacySettingsUpdateArgs} args - Arguments to update one PrivacySettings.
     * @example
     * // Update one PrivacySettings
     * const privacySettings = await prisma.privacySettings.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends PrivacySettingsUpdateArgs>(args: SelectSubset<T, PrivacySettingsUpdateArgs<ExtArgs>>): Prisma__PrivacySettingsClient<$Result.GetResult<Prisma.$PrivacySettingsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more PrivacySettings.
     * @param {PrivacySettingsDeleteManyArgs} args - Arguments to filter PrivacySettings to delete.
     * @example
     * // Delete a few PrivacySettings
     * const { count } = await prisma.privacySettings.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends PrivacySettingsDeleteManyArgs>(args?: SelectSubset<T, PrivacySettingsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PrivacySettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PrivacySettingsUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many PrivacySettings
     * const privacySettings = await prisma.privacySettings.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends PrivacySettingsUpdateManyArgs>(args: SelectSubset<T, PrivacySettingsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PrivacySettings and returns the data updated in the database.
     * @param {PrivacySettingsUpdateManyAndReturnArgs} args - Arguments to update many PrivacySettings.
     * @example
     * // Update many PrivacySettings
     * const privacySettings = await prisma.privacySettings.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more PrivacySettings and only return the `userId`
     * const privacySettingsWithUserIdOnly = await prisma.privacySettings.updateManyAndReturn({
     *   select: { userId: true },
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
    updateManyAndReturn<T extends PrivacySettingsUpdateManyAndReturnArgs>(args: SelectSubset<T, PrivacySettingsUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PrivacySettingsPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one PrivacySettings.
     * @param {PrivacySettingsUpsertArgs} args - Arguments to update or create a PrivacySettings.
     * @example
     * // Update or create a PrivacySettings
     * const privacySettings = await prisma.privacySettings.upsert({
     *   create: {
     *     // ... data to create a PrivacySettings
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the PrivacySettings we want to update
     *   }
     * })
     */
    upsert<T extends PrivacySettingsUpsertArgs>(args: SelectSubset<T, PrivacySettingsUpsertArgs<ExtArgs>>): Prisma__PrivacySettingsClient<$Result.GetResult<Prisma.$PrivacySettingsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of PrivacySettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PrivacySettingsCountArgs} args - Arguments to filter PrivacySettings to count.
     * @example
     * // Count the number of PrivacySettings
     * const count = await prisma.privacySettings.count({
     *   where: {
     *     // ... the filter for the PrivacySettings we want to count
     *   }
     * })
    **/
    count<T extends PrivacySettingsCountArgs>(
      args?: Subset<T, PrivacySettingsCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], PrivacySettingsCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a PrivacySettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PrivacySettingsAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends PrivacySettingsAggregateArgs>(args: Subset<T, PrivacySettingsAggregateArgs>): Prisma.PrismaPromise<GetPrivacySettingsAggregateType<T>>

    /**
     * Group by PrivacySettings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PrivacySettingsGroupByArgs} args - Group by arguments.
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
      T extends PrivacySettingsGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: PrivacySettingsGroupByArgs['orderBy'] }
        : { orderBy?: PrivacySettingsGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, PrivacySettingsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetPrivacySettingsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the PrivacySettings model
   */
  readonly fields: PrivacySettingsFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for PrivacySettings.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__PrivacySettingsClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the PrivacySettings model
   */
  interface PrivacySettingsFieldRefs {
    readonly userId: FieldRef<"PrivacySettings", 'String'>
    readonly ageYears: FieldRef<"PrivacySettings", 'Int'>
    readonly isTeen: FieldRef<"PrivacySettings", 'Boolean'>
    readonly privateAccount: FieldRef<"PrivacySettings", 'Boolean'>
    readonly allowStrangerDms: FieldRef<"PrivacySettings", 'Boolean'>
    readonly watchInvitePolicy: FieldRef<"PrivacySettings", 'String'>
    readonly personalizedAds: FieldRef<"PrivacySettings", 'Boolean'>
    readonly sensitiveContentFilter: FieldRef<"PrivacySettings", 'String'>
    readonly updatedAt: FieldRef<"PrivacySettings", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * PrivacySettings findUnique
   */
  export type PrivacySettingsFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PrivacySettings
     */
    select?: PrivacySettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PrivacySettings
     */
    omit?: PrivacySettingsOmit<ExtArgs> | null
    /**
     * Filter, which PrivacySettings to fetch.
     */
    where: PrivacySettingsWhereUniqueInput
  }

  /**
   * PrivacySettings findUniqueOrThrow
   */
  export type PrivacySettingsFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PrivacySettings
     */
    select?: PrivacySettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PrivacySettings
     */
    omit?: PrivacySettingsOmit<ExtArgs> | null
    /**
     * Filter, which PrivacySettings to fetch.
     */
    where: PrivacySettingsWhereUniqueInput
  }

  /**
   * PrivacySettings findFirst
   */
  export type PrivacySettingsFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PrivacySettings
     */
    select?: PrivacySettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PrivacySettings
     */
    omit?: PrivacySettingsOmit<ExtArgs> | null
    /**
     * Filter, which PrivacySettings to fetch.
     */
    where?: PrivacySettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PrivacySettings to fetch.
     */
    orderBy?: PrivacySettingsOrderByWithRelationInput | PrivacySettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PrivacySettings.
     */
    cursor?: PrivacySettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PrivacySettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PrivacySettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PrivacySettings.
     */
    distinct?: PrivacySettingsScalarFieldEnum | PrivacySettingsScalarFieldEnum[]
  }

  /**
   * PrivacySettings findFirstOrThrow
   */
  export type PrivacySettingsFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PrivacySettings
     */
    select?: PrivacySettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PrivacySettings
     */
    omit?: PrivacySettingsOmit<ExtArgs> | null
    /**
     * Filter, which PrivacySettings to fetch.
     */
    where?: PrivacySettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PrivacySettings to fetch.
     */
    orderBy?: PrivacySettingsOrderByWithRelationInput | PrivacySettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PrivacySettings.
     */
    cursor?: PrivacySettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PrivacySettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PrivacySettings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PrivacySettings.
     */
    distinct?: PrivacySettingsScalarFieldEnum | PrivacySettingsScalarFieldEnum[]
  }

  /**
   * PrivacySettings findMany
   */
  export type PrivacySettingsFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PrivacySettings
     */
    select?: PrivacySettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PrivacySettings
     */
    omit?: PrivacySettingsOmit<ExtArgs> | null
    /**
     * Filter, which PrivacySettings to fetch.
     */
    where?: PrivacySettingsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PrivacySettings to fetch.
     */
    orderBy?: PrivacySettingsOrderByWithRelationInput | PrivacySettingsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing PrivacySettings.
     */
    cursor?: PrivacySettingsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PrivacySettings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PrivacySettings.
     */
    skip?: number
    distinct?: PrivacySettingsScalarFieldEnum | PrivacySettingsScalarFieldEnum[]
  }

  /**
   * PrivacySettings create
   */
  export type PrivacySettingsCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PrivacySettings
     */
    select?: PrivacySettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PrivacySettings
     */
    omit?: PrivacySettingsOmit<ExtArgs> | null
    /**
     * The data needed to create a PrivacySettings.
     */
    data: XOR<PrivacySettingsCreateInput, PrivacySettingsUncheckedCreateInput>
  }

  /**
   * PrivacySettings createMany
   */
  export type PrivacySettingsCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many PrivacySettings.
     */
    data: PrivacySettingsCreateManyInput | PrivacySettingsCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * PrivacySettings createManyAndReturn
   */
  export type PrivacySettingsCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PrivacySettings
     */
    select?: PrivacySettingsSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PrivacySettings
     */
    omit?: PrivacySettingsOmit<ExtArgs> | null
    /**
     * The data used to create many PrivacySettings.
     */
    data: PrivacySettingsCreateManyInput | PrivacySettingsCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * PrivacySettings update
   */
  export type PrivacySettingsUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PrivacySettings
     */
    select?: PrivacySettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PrivacySettings
     */
    omit?: PrivacySettingsOmit<ExtArgs> | null
    /**
     * The data needed to update a PrivacySettings.
     */
    data: XOR<PrivacySettingsUpdateInput, PrivacySettingsUncheckedUpdateInput>
    /**
     * Choose, which PrivacySettings to update.
     */
    where: PrivacySettingsWhereUniqueInput
  }

  /**
   * PrivacySettings updateMany
   */
  export type PrivacySettingsUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update PrivacySettings.
     */
    data: XOR<PrivacySettingsUpdateManyMutationInput, PrivacySettingsUncheckedUpdateManyInput>
    /**
     * Filter which PrivacySettings to update
     */
    where?: PrivacySettingsWhereInput
    /**
     * Limit how many PrivacySettings to update.
     */
    limit?: number
  }

  /**
   * PrivacySettings updateManyAndReturn
   */
  export type PrivacySettingsUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PrivacySettings
     */
    select?: PrivacySettingsSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PrivacySettings
     */
    omit?: PrivacySettingsOmit<ExtArgs> | null
    /**
     * The data used to update PrivacySettings.
     */
    data: XOR<PrivacySettingsUpdateManyMutationInput, PrivacySettingsUncheckedUpdateManyInput>
    /**
     * Filter which PrivacySettings to update
     */
    where?: PrivacySettingsWhereInput
    /**
     * Limit how many PrivacySettings to update.
     */
    limit?: number
  }

  /**
   * PrivacySettings upsert
   */
  export type PrivacySettingsUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PrivacySettings
     */
    select?: PrivacySettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PrivacySettings
     */
    omit?: PrivacySettingsOmit<ExtArgs> | null
    /**
     * The filter to search for the PrivacySettings to update in case it exists.
     */
    where: PrivacySettingsWhereUniqueInput
    /**
     * In case the PrivacySettings found by the `where` argument doesn't exist, create a new PrivacySettings with this data.
     */
    create: XOR<PrivacySettingsCreateInput, PrivacySettingsUncheckedCreateInput>
    /**
     * In case the PrivacySettings was found with the provided `where` argument, update it with this data.
     */
    update: XOR<PrivacySettingsUpdateInput, PrivacySettingsUncheckedUpdateInput>
  }

  /**
   * PrivacySettings delete
   */
  export type PrivacySettingsDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PrivacySettings
     */
    select?: PrivacySettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PrivacySettings
     */
    omit?: PrivacySettingsOmit<ExtArgs> | null
    /**
     * Filter which PrivacySettings to delete.
     */
    where: PrivacySettingsWhereUniqueInput
  }

  /**
   * PrivacySettings deleteMany
   */
  export type PrivacySettingsDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PrivacySettings to delete
     */
    where?: PrivacySettingsWhereInput
    /**
     * Limit how many PrivacySettings to delete.
     */
    limit?: number
  }

  /**
   * PrivacySettings without action
   */
  export type PrivacySettingsDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PrivacySettings
     */
    select?: PrivacySettingsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PrivacySettings
     */
    omit?: PrivacySettingsOmit<ExtArgs> | null
  }


  /**
   * Model DataRightSaga
   */

  export type AggregateDataRightSaga = {
    _count: DataRightSagaCountAggregateOutputType | null
    _min: DataRightSagaMinAggregateOutputType | null
    _max: DataRightSagaMaxAggregateOutputType | null
  }

  export type DataRightSagaMinAggregateOutputType = {
    id: string | null
    userId: string | null
    kind: string | null
    status: string | null
    bundleUrl: string | null
    scheduledAt: Date | null
    completedAt: Date | null
    createdAt: Date | null
  }

  export type DataRightSagaMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    kind: string | null
    status: string | null
    bundleUrl: string | null
    scheduledAt: Date | null
    completedAt: Date | null
    createdAt: Date | null
  }

  export type DataRightSagaCountAggregateOutputType = {
    id: number
    userId: number
    kind: number
    status: number
    bundleUrl: number
    scheduledAt: number
    completedAt: number
    createdAt: number
    _all: number
  }


  export type DataRightSagaMinAggregateInputType = {
    id?: true
    userId?: true
    kind?: true
    status?: true
    bundleUrl?: true
    scheduledAt?: true
    completedAt?: true
    createdAt?: true
  }

  export type DataRightSagaMaxAggregateInputType = {
    id?: true
    userId?: true
    kind?: true
    status?: true
    bundleUrl?: true
    scheduledAt?: true
    completedAt?: true
    createdAt?: true
  }

  export type DataRightSagaCountAggregateInputType = {
    id?: true
    userId?: true
    kind?: true
    status?: true
    bundleUrl?: true
    scheduledAt?: true
    completedAt?: true
    createdAt?: true
    _all?: true
  }

  export type DataRightSagaAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which DataRightSaga to aggregate.
     */
    where?: DataRightSagaWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of DataRightSagas to fetch.
     */
    orderBy?: DataRightSagaOrderByWithRelationInput | DataRightSagaOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: DataRightSagaWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` DataRightSagas from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` DataRightSagas.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned DataRightSagas
    **/
    _count?: true | DataRightSagaCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: DataRightSagaMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: DataRightSagaMaxAggregateInputType
  }

  export type GetDataRightSagaAggregateType<T extends DataRightSagaAggregateArgs> = {
        [P in keyof T & keyof AggregateDataRightSaga]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateDataRightSaga[P]>
      : GetScalarType<T[P], AggregateDataRightSaga[P]>
  }




  export type DataRightSagaGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: DataRightSagaWhereInput
    orderBy?: DataRightSagaOrderByWithAggregationInput | DataRightSagaOrderByWithAggregationInput[]
    by: DataRightSagaScalarFieldEnum[] | DataRightSagaScalarFieldEnum
    having?: DataRightSagaScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: DataRightSagaCountAggregateInputType | true
    _min?: DataRightSagaMinAggregateInputType
    _max?: DataRightSagaMaxAggregateInputType
  }

  export type DataRightSagaGroupByOutputType = {
    id: string
    userId: string
    kind: string
    status: string
    bundleUrl: string | null
    scheduledAt: Date | null
    completedAt: Date | null
    createdAt: Date
    _count: DataRightSagaCountAggregateOutputType | null
    _min: DataRightSagaMinAggregateOutputType | null
    _max: DataRightSagaMaxAggregateOutputType | null
  }

  type GetDataRightSagaGroupByPayload<T extends DataRightSagaGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<DataRightSagaGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof DataRightSagaGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], DataRightSagaGroupByOutputType[P]>
            : GetScalarType<T[P], DataRightSagaGroupByOutputType[P]>
        }
      >
    >


  export type DataRightSagaSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    kind?: boolean
    status?: boolean
    bundleUrl?: boolean
    scheduledAt?: boolean
    completedAt?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["dataRightSaga"]>

  export type DataRightSagaSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    kind?: boolean
    status?: boolean
    bundleUrl?: boolean
    scheduledAt?: boolean
    completedAt?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["dataRightSaga"]>

  export type DataRightSagaSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    kind?: boolean
    status?: boolean
    bundleUrl?: boolean
    scheduledAt?: boolean
    completedAt?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["dataRightSaga"]>

  export type DataRightSagaSelectScalar = {
    id?: boolean
    userId?: boolean
    kind?: boolean
    status?: boolean
    bundleUrl?: boolean
    scheduledAt?: boolean
    completedAt?: boolean
    createdAt?: boolean
  }

  export type DataRightSagaOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "kind" | "status" | "bundleUrl" | "scheduledAt" | "completedAt" | "createdAt", ExtArgs["result"]["dataRightSaga"]>

  export type $DataRightSagaPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "DataRightSaga"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      kind: string
      status: string
      bundleUrl: string | null
      scheduledAt: Date | null
      completedAt: Date | null
      createdAt: Date
    }, ExtArgs["result"]["dataRightSaga"]>
    composites: {}
  }

  type DataRightSagaGetPayload<S extends boolean | null | undefined | DataRightSagaDefaultArgs> = $Result.GetResult<Prisma.$DataRightSagaPayload, S>

  type DataRightSagaCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<DataRightSagaFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: DataRightSagaCountAggregateInputType | true
    }

  export interface DataRightSagaDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['DataRightSaga'], meta: { name: 'DataRightSaga' } }
    /**
     * Find zero or one DataRightSaga that matches the filter.
     * @param {DataRightSagaFindUniqueArgs} args - Arguments to find a DataRightSaga
     * @example
     * // Get one DataRightSaga
     * const dataRightSaga = await prisma.dataRightSaga.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends DataRightSagaFindUniqueArgs>(args: SelectSubset<T, DataRightSagaFindUniqueArgs<ExtArgs>>): Prisma__DataRightSagaClient<$Result.GetResult<Prisma.$DataRightSagaPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one DataRightSaga that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {DataRightSagaFindUniqueOrThrowArgs} args - Arguments to find a DataRightSaga
     * @example
     * // Get one DataRightSaga
     * const dataRightSaga = await prisma.dataRightSaga.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends DataRightSagaFindUniqueOrThrowArgs>(args: SelectSubset<T, DataRightSagaFindUniqueOrThrowArgs<ExtArgs>>): Prisma__DataRightSagaClient<$Result.GetResult<Prisma.$DataRightSagaPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first DataRightSaga that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DataRightSagaFindFirstArgs} args - Arguments to find a DataRightSaga
     * @example
     * // Get one DataRightSaga
     * const dataRightSaga = await prisma.dataRightSaga.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends DataRightSagaFindFirstArgs>(args?: SelectSubset<T, DataRightSagaFindFirstArgs<ExtArgs>>): Prisma__DataRightSagaClient<$Result.GetResult<Prisma.$DataRightSagaPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first DataRightSaga that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DataRightSagaFindFirstOrThrowArgs} args - Arguments to find a DataRightSaga
     * @example
     * // Get one DataRightSaga
     * const dataRightSaga = await prisma.dataRightSaga.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends DataRightSagaFindFirstOrThrowArgs>(args?: SelectSubset<T, DataRightSagaFindFirstOrThrowArgs<ExtArgs>>): Prisma__DataRightSagaClient<$Result.GetResult<Prisma.$DataRightSagaPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more DataRightSagas that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DataRightSagaFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all DataRightSagas
     * const dataRightSagas = await prisma.dataRightSaga.findMany()
     * 
     * // Get first 10 DataRightSagas
     * const dataRightSagas = await prisma.dataRightSaga.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const dataRightSagaWithIdOnly = await prisma.dataRightSaga.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends DataRightSagaFindManyArgs>(args?: SelectSubset<T, DataRightSagaFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$DataRightSagaPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a DataRightSaga.
     * @param {DataRightSagaCreateArgs} args - Arguments to create a DataRightSaga.
     * @example
     * // Create one DataRightSaga
     * const DataRightSaga = await prisma.dataRightSaga.create({
     *   data: {
     *     // ... data to create a DataRightSaga
     *   }
     * })
     * 
     */
    create<T extends DataRightSagaCreateArgs>(args: SelectSubset<T, DataRightSagaCreateArgs<ExtArgs>>): Prisma__DataRightSagaClient<$Result.GetResult<Prisma.$DataRightSagaPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many DataRightSagas.
     * @param {DataRightSagaCreateManyArgs} args - Arguments to create many DataRightSagas.
     * @example
     * // Create many DataRightSagas
     * const dataRightSaga = await prisma.dataRightSaga.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends DataRightSagaCreateManyArgs>(args?: SelectSubset<T, DataRightSagaCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many DataRightSagas and returns the data saved in the database.
     * @param {DataRightSagaCreateManyAndReturnArgs} args - Arguments to create many DataRightSagas.
     * @example
     * // Create many DataRightSagas
     * const dataRightSaga = await prisma.dataRightSaga.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many DataRightSagas and only return the `id`
     * const dataRightSagaWithIdOnly = await prisma.dataRightSaga.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends DataRightSagaCreateManyAndReturnArgs>(args?: SelectSubset<T, DataRightSagaCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$DataRightSagaPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a DataRightSaga.
     * @param {DataRightSagaDeleteArgs} args - Arguments to delete one DataRightSaga.
     * @example
     * // Delete one DataRightSaga
     * const DataRightSaga = await prisma.dataRightSaga.delete({
     *   where: {
     *     // ... filter to delete one DataRightSaga
     *   }
     * })
     * 
     */
    delete<T extends DataRightSagaDeleteArgs>(args: SelectSubset<T, DataRightSagaDeleteArgs<ExtArgs>>): Prisma__DataRightSagaClient<$Result.GetResult<Prisma.$DataRightSagaPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one DataRightSaga.
     * @param {DataRightSagaUpdateArgs} args - Arguments to update one DataRightSaga.
     * @example
     * // Update one DataRightSaga
     * const dataRightSaga = await prisma.dataRightSaga.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends DataRightSagaUpdateArgs>(args: SelectSubset<T, DataRightSagaUpdateArgs<ExtArgs>>): Prisma__DataRightSagaClient<$Result.GetResult<Prisma.$DataRightSagaPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more DataRightSagas.
     * @param {DataRightSagaDeleteManyArgs} args - Arguments to filter DataRightSagas to delete.
     * @example
     * // Delete a few DataRightSagas
     * const { count } = await prisma.dataRightSaga.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends DataRightSagaDeleteManyArgs>(args?: SelectSubset<T, DataRightSagaDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more DataRightSagas.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DataRightSagaUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many DataRightSagas
     * const dataRightSaga = await prisma.dataRightSaga.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends DataRightSagaUpdateManyArgs>(args: SelectSubset<T, DataRightSagaUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more DataRightSagas and returns the data updated in the database.
     * @param {DataRightSagaUpdateManyAndReturnArgs} args - Arguments to update many DataRightSagas.
     * @example
     * // Update many DataRightSagas
     * const dataRightSaga = await prisma.dataRightSaga.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more DataRightSagas and only return the `id`
     * const dataRightSagaWithIdOnly = await prisma.dataRightSaga.updateManyAndReturn({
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
    updateManyAndReturn<T extends DataRightSagaUpdateManyAndReturnArgs>(args: SelectSubset<T, DataRightSagaUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$DataRightSagaPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one DataRightSaga.
     * @param {DataRightSagaUpsertArgs} args - Arguments to update or create a DataRightSaga.
     * @example
     * // Update or create a DataRightSaga
     * const dataRightSaga = await prisma.dataRightSaga.upsert({
     *   create: {
     *     // ... data to create a DataRightSaga
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the DataRightSaga we want to update
     *   }
     * })
     */
    upsert<T extends DataRightSagaUpsertArgs>(args: SelectSubset<T, DataRightSagaUpsertArgs<ExtArgs>>): Prisma__DataRightSagaClient<$Result.GetResult<Prisma.$DataRightSagaPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of DataRightSagas.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DataRightSagaCountArgs} args - Arguments to filter DataRightSagas to count.
     * @example
     * // Count the number of DataRightSagas
     * const count = await prisma.dataRightSaga.count({
     *   where: {
     *     // ... the filter for the DataRightSagas we want to count
     *   }
     * })
    **/
    count<T extends DataRightSagaCountArgs>(
      args?: Subset<T, DataRightSagaCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], DataRightSagaCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a DataRightSaga.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DataRightSagaAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends DataRightSagaAggregateArgs>(args: Subset<T, DataRightSagaAggregateArgs>): Prisma.PrismaPromise<GetDataRightSagaAggregateType<T>>

    /**
     * Group by DataRightSaga.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {DataRightSagaGroupByArgs} args - Group by arguments.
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
      T extends DataRightSagaGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: DataRightSagaGroupByArgs['orderBy'] }
        : { orderBy?: DataRightSagaGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, DataRightSagaGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetDataRightSagaGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the DataRightSaga model
   */
  readonly fields: DataRightSagaFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for DataRightSaga.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__DataRightSagaClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the DataRightSaga model
   */
  interface DataRightSagaFieldRefs {
    readonly id: FieldRef<"DataRightSaga", 'String'>
    readonly userId: FieldRef<"DataRightSaga", 'String'>
    readonly kind: FieldRef<"DataRightSaga", 'String'>
    readonly status: FieldRef<"DataRightSaga", 'String'>
    readonly bundleUrl: FieldRef<"DataRightSaga", 'String'>
    readonly scheduledAt: FieldRef<"DataRightSaga", 'DateTime'>
    readonly completedAt: FieldRef<"DataRightSaga", 'DateTime'>
    readonly createdAt: FieldRef<"DataRightSaga", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * DataRightSaga findUnique
   */
  export type DataRightSagaFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DataRightSaga
     */
    select?: DataRightSagaSelect<ExtArgs> | null
    /**
     * Omit specific fields from the DataRightSaga
     */
    omit?: DataRightSagaOmit<ExtArgs> | null
    /**
     * Filter, which DataRightSaga to fetch.
     */
    where: DataRightSagaWhereUniqueInput
  }

  /**
   * DataRightSaga findUniqueOrThrow
   */
  export type DataRightSagaFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DataRightSaga
     */
    select?: DataRightSagaSelect<ExtArgs> | null
    /**
     * Omit specific fields from the DataRightSaga
     */
    omit?: DataRightSagaOmit<ExtArgs> | null
    /**
     * Filter, which DataRightSaga to fetch.
     */
    where: DataRightSagaWhereUniqueInput
  }

  /**
   * DataRightSaga findFirst
   */
  export type DataRightSagaFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DataRightSaga
     */
    select?: DataRightSagaSelect<ExtArgs> | null
    /**
     * Omit specific fields from the DataRightSaga
     */
    omit?: DataRightSagaOmit<ExtArgs> | null
    /**
     * Filter, which DataRightSaga to fetch.
     */
    where?: DataRightSagaWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of DataRightSagas to fetch.
     */
    orderBy?: DataRightSagaOrderByWithRelationInput | DataRightSagaOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for DataRightSagas.
     */
    cursor?: DataRightSagaWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` DataRightSagas from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` DataRightSagas.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of DataRightSagas.
     */
    distinct?: DataRightSagaScalarFieldEnum | DataRightSagaScalarFieldEnum[]
  }

  /**
   * DataRightSaga findFirstOrThrow
   */
  export type DataRightSagaFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DataRightSaga
     */
    select?: DataRightSagaSelect<ExtArgs> | null
    /**
     * Omit specific fields from the DataRightSaga
     */
    omit?: DataRightSagaOmit<ExtArgs> | null
    /**
     * Filter, which DataRightSaga to fetch.
     */
    where?: DataRightSagaWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of DataRightSagas to fetch.
     */
    orderBy?: DataRightSagaOrderByWithRelationInput | DataRightSagaOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for DataRightSagas.
     */
    cursor?: DataRightSagaWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` DataRightSagas from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` DataRightSagas.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of DataRightSagas.
     */
    distinct?: DataRightSagaScalarFieldEnum | DataRightSagaScalarFieldEnum[]
  }

  /**
   * DataRightSaga findMany
   */
  export type DataRightSagaFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DataRightSaga
     */
    select?: DataRightSagaSelect<ExtArgs> | null
    /**
     * Omit specific fields from the DataRightSaga
     */
    omit?: DataRightSagaOmit<ExtArgs> | null
    /**
     * Filter, which DataRightSagas to fetch.
     */
    where?: DataRightSagaWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of DataRightSagas to fetch.
     */
    orderBy?: DataRightSagaOrderByWithRelationInput | DataRightSagaOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing DataRightSagas.
     */
    cursor?: DataRightSagaWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` DataRightSagas from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` DataRightSagas.
     */
    skip?: number
    distinct?: DataRightSagaScalarFieldEnum | DataRightSagaScalarFieldEnum[]
  }

  /**
   * DataRightSaga create
   */
  export type DataRightSagaCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DataRightSaga
     */
    select?: DataRightSagaSelect<ExtArgs> | null
    /**
     * Omit specific fields from the DataRightSaga
     */
    omit?: DataRightSagaOmit<ExtArgs> | null
    /**
     * The data needed to create a DataRightSaga.
     */
    data: XOR<DataRightSagaCreateInput, DataRightSagaUncheckedCreateInput>
  }

  /**
   * DataRightSaga createMany
   */
  export type DataRightSagaCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many DataRightSagas.
     */
    data: DataRightSagaCreateManyInput | DataRightSagaCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * DataRightSaga createManyAndReturn
   */
  export type DataRightSagaCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DataRightSaga
     */
    select?: DataRightSagaSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the DataRightSaga
     */
    omit?: DataRightSagaOmit<ExtArgs> | null
    /**
     * The data used to create many DataRightSagas.
     */
    data: DataRightSagaCreateManyInput | DataRightSagaCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * DataRightSaga update
   */
  export type DataRightSagaUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DataRightSaga
     */
    select?: DataRightSagaSelect<ExtArgs> | null
    /**
     * Omit specific fields from the DataRightSaga
     */
    omit?: DataRightSagaOmit<ExtArgs> | null
    /**
     * The data needed to update a DataRightSaga.
     */
    data: XOR<DataRightSagaUpdateInput, DataRightSagaUncheckedUpdateInput>
    /**
     * Choose, which DataRightSaga to update.
     */
    where: DataRightSagaWhereUniqueInput
  }

  /**
   * DataRightSaga updateMany
   */
  export type DataRightSagaUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update DataRightSagas.
     */
    data: XOR<DataRightSagaUpdateManyMutationInput, DataRightSagaUncheckedUpdateManyInput>
    /**
     * Filter which DataRightSagas to update
     */
    where?: DataRightSagaWhereInput
    /**
     * Limit how many DataRightSagas to update.
     */
    limit?: number
  }

  /**
   * DataRightSaga updateManyAndReturn
   */
  export type DataRightSagaUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DataRightSaga
     */
    select?: DataRightSagaSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the DataRightSaga
     */
    omit?: DataRightSagaOmit<ExtArgs> | null
    /**
     * The data used to update DataRightSagas.
     */
    data: XOR<DataRightSagaUpdateManyMutationInput, DataRightSagaUncheckedUpdateManyInput>
    /**
     * Filter which DataRightSagas to update
     */
    where?: DataRightSagaWhereInput
    /**
     * Limit how many DataRightSagas to update.
     */
    limit?: number
  }

  /**
   * DataRightSaga upsert
   */
  export type DataRightSagaUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DataRightSaga
     */
    select?: DataRightSagaSelect<ExtArgs> | null
    /**
     * Omit specific fields from the DataRightSaga
     */
    omit?: DataRightSagaOmit<ExtArgs> | null
    /**
     * The filter to search for the DataRightSaga to update in case it exists.
     */
    where: DataRightSagaWhereUniqueInput
    /**
     * In case the DataRightSaga found by the `where` argument doesn't exist, create a new DataRightSaga with this data.
     */
    create: XOR<DataRightSagaCreateInput, DataRightSagaUncheckedCreateInput>
    /**
     * In case the DataRightSaga was found with the provided `where` argument, update it with this data.
     */
    update: XOR<DataRightSagaUpdateInput, DataRightSagaUncheckedUpdateInput>
  }

  /**
   * DataRightSaga delete
   */
  export type DataRightSagaDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DataRightSaga
     */
    select?: DataRightSagaSelect<ExtArgs> | null
    /**
     * Omit specific fields from the DataRightSaga
     */
    omit?: DataRightSagaOmit<ExtArgs> | null
    /**
     * Filter which DataRightSaga to delete.
     */
    where: DataRightSagaWhereUniqueInput
  }

  /**
   * DataRightSaga deleteMany
   */
  export type DataRightSagaDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which DataRightSagas to delete
     */
    where?: DataRightSagaWhereInput
    /**
     * Limit how many DataRightSagas to delete.
     */
    limit?: number
  }

  /**
   * DataRightSaga without action
   */
  export type DataRightSagaDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the DataRightSaga
     */
    select?: DataRightSagaSelect<ExtArgs> | null
    /**
     * Omit specific fields from the DataRightSaga
     */
    omit?: DataRightSagaOmit<ExtArgs> | null
  }


  /**
   * Model AdminAuditLog
   */

  export type AggregateAdminAuditLog = {
    _count: AdminAuditLogCountAggregateOutputType | null
    _min: AdminAuditLogMinAggregateOutputType | null
    _max: AdminAuditLogMaxAggregateOutputType | null
  }

  export type AdminAuditLogMinAggregateOutputType = {
    id: string | null
    actorId: string | null
    actorRole: string | null
    action: string | null
    targetId: string | null
    reason: string | null
    createdAt: Date | null
  }

  export type AdminAuditLogMaxAggregateOutputType = {
    id: string | null
    actorId: string | null
    actorRole: string | null
    action: string | null
    targetId: string | null
    reason: string | null
    createdAt: Date | null
  }

  export type AdminAuditLogCountAggregateOutputType = {
    id: number
    actorId: number
    actorRole: number
    action: number
    targetId: number
    reason: number
    createdAt: number
    _all: number
  }


  export type AdminAuditLogMinAggregateInputType = {
    id?: true
    actorId?: true
    actorRole?: true
    action?: true
    targetId?: true
    reason?: true
    createdAt?: true
  }

  export type AdminAuditLogMaxAggregateInputType = {
    id?: true
    actorId?: true
    actorRole?: true
    action?: true
    targetId?: true
    reason?: true
    createdAt?: true
  }

  export type AdminAuditLogCountAggregateInputType = {
    id?: true
    actorId?: true
    actorRole?: true
    action?: true
    targetId?: true
    reason?: true
    createdAt?: true
    _all?: true
  }

  export type AdminAuditLogAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which AdminAuditLog to aggregate.
     */
    where?: AdminAuditLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AdminAuditLogs to fetch.
     */
    orderBy?: AdminAuditLogOrderByWithRelationInput | AdminAuditLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: AdminAuditLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AdminAuditLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AdminAuditLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned AdminAuditLogs
    **/
    _count?: true | AdminAuditLogCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: AdminAuditLogMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: AdminAuditLogMaxAggregateInputType
  }

  export type GetAdminAuditLogAggregateType<T extends AdminAuditLogAggregateArgs> = {
        [P in keyof T & keyof AggregateAdminAuditLog]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateAdminAuditLog[P]>
      : GetScalarType<T[P], AggregateAdminAuditLog[P]>
  }




  export type AdminAuditLogGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: AdminAuditLogWhereInput
    orderBy?: AdminAuditLogOrderByWithAggregationInput | AdminAuditLogOrderByWithAggregationInput[]
    by: AdminAuditLogScalarFieldEnum[] | AdminAuditLogScalarFieldEnum
    having?: AdminAuditLogScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: AdminAuditLogCountAggregateInputType | true
    _min?: AdminAuditLogMinAggregateInputType
    _max?: AdminAuditLogMaxAggregateInputType
  }

  export type AdminAuditLogGroupByOutputType = {
    id: string
    actorId: string
    actorRole: string
    action: string
    targetId: string
    reason: string
    createdAt: Date
    _count: AdminAuditLogCountAggregateOutputType | null
    _min: AdminAuditLogMinAggregateOutputType | null
    _max: AdminAuditLogMaxAggregateOutputType | null
  }

  type GetAdminAuditLogGroupByPayload<T extends AdminAuditLogGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<AdminAuditLogGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof AdminAuditLogGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], AdminAuditLogGroupByOutputType[P]>
            : GetScalarType<T[P], AdminAuditLogGroupByOutputType[P]>
        }
      >
    >


  export type AdminAuditLogSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    actorId?: boolean
    actorRole?: boolean
    action?: boolean
    targetId?: boolean
    reason?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["adminAuditLog"]>

  export type AdminAuditLogSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    actorId?: boolean
    actorRole?: boolean
    action?: boolean
    targetId?: boolean
    reason?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["adminAuditLog"]>

  export type AdminAuditLogSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    actorId?: boolean
    actorRole?: boolean
    action?: boolean
    targetId?: boolean
    reason?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["adminAuditLog"]>

  export type AdminAuditLogSelectScalar = {
    id?: boolean
    actorId?: boolean
    actorRole?: boolean
    action?: boolean
    targetId?: boolean
    reason?: boolean
    createdAt?: boolean
  }

  export type AdminAuditLogOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "actorId" | "actorRole" | "action" | "targetId" | "reason" | "createdAt", ExtArgs["result"]["adminAuditLog"]>

  export type $AdminAuditLogPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "AdminAuditLog"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      actorId: string
      actorRole: string
      action: string
      targetId: string
      reason: string
      createdAt: Date
    }, ExtArgs["result"]["adminAuditLog"]>
    composites: {}
  }

  type AdminAuditLogGetPayload<S extends boolean | null | undefined | AdminAuditLogDefaultArgs> = $Result.GetResult<Prisma.$AdminAuditLogPayload, S>

  type AdminAuditLogCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<AdminAuditLogFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: AdminAuditLogCountAggregateInputType | true
    }

  export interface AdminAuditLogDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['AdminAuditLog'], meta: { name: 'AdminAuditLog' } }
    /**
     * Find zero or one AdminAuditLog that matches the filter.
     * @param {AdminAuditLogFindUniqueArgs} args - Arguments to find a AdminAuditLog
     * @example
     * // Get one AdminAuditLog
     * const adminAuditLog = await prisma.adminAuditLog.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends AdminAuditLogFindUniqueArgs>(args: SelectSubset<T, AdminAuditLogFindUniqueArgs<ExtArgs>>): Prisma__AdminAuditLogClient<$Result.GetResult<Prisma.$AdminAuditLogPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one AdminAuditLog that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {AdminAuditLogFindUniqueOrThrowArgs} args - Arguments to find a AdminAuditLog
     * @example
     * // Get one AdminAuditLog
     * const adminAuditLog = await prisma.adminAuditLog.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends AdminAuditLogFindUniqueOrThrowArgs>(args: SelectSubset<T, AdminAuditLogFindUniqueOrThrowArgs<ExtArgs>>): Prisma__AdminAuditLogClient<$Result.GetResult<Prisma.$AdminAuditLogPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first AdminAuditLog that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AdminAuditLogFindFirstArgs} args - Arguments to find a AdminAuditLog
     * @example
     * // Get one AdminAuditLog
     * const adminAuditLog = await prisma.adminAuditLog.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends AdminAuditLogFindFirstArgs>(args?: SelectSubset<T, AdminAuditLogFindFirstArgs<ExtArgs>>): Prisma__AdminAuditLogClient<$Result.GetResult<Prisma.$AdminAuditLogPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first AdminAuditLog that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AdminAuditLogFindFirstOrThrowArgs} args - Arguments to find a AdminAuditLog
     * @example
     * // Get one AdminAuditLog
     * const adminAuditLog = await prisma.adminAuditLog.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends AdminAuditLogFindFirstOrThrowArgs>(args?: SelectSubset<T, AdminAuditLogFindFirstOrThrowArgs<ExtArgs>>): Prisma__AdminAuditLogClient<$Result.GetResult<Prisma.$AdminAuditLogPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more AdminAuditLogs that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AdminAuditLogFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all AdminAuditLogs
     * const adminAuditLogs = await prisma.adminAuditLog.findMany()
     * 
     * // Get first 10 AdminAuditLogs
     * const adminAuditLogs = await prisma.adminAuditLog.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const adminAuditLogWithIdOnly = await prisma.adminAuditLog.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends AdminAuditLogFindManyArgs>(args?: SelectSubset<T, AdminAuditLogFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AdminAuditLogPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a AdminAuditLog.
     * @param {AdminAuditLogCreateArgs} args - Arguments to create a AdminAuditLog.
     * @example
     * // Create one AdminAuditLog
     * const AdminAuditLog = await prisma.adminAuditLog.create({
     *   data: {
     *     // ... data to create a AdminAuditLog
     *   }
     * })
     * 
     */
    create<T extends AdminAuditLogCreateArgs>(args: SelectSubset<T, AdminAuditLogCreateArgs<ExtArgs>>): Prisma__AdminAuditLogClient<$Result.GetResult<Prisma.$AdminAuditLogPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many AdminAuditLogs.
     * @param {AdminAuditLogCreateManyArgs} args - Arguments to create many AdminAuditLogs.
     * @example
     * // Create many AdminAuditLogs
     * const adminAuditLog = await prisma.adminAuditLog.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends AdminAuditLogCreateManyArgs>(args?: SelectSubset<T, AdminAuditLogCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many AdminAuditLogs and returns the data saved in the database.
     * @param {AdminAuditLogCreateManyAndReturnArgs} args - Arguments to create many AdminAuditLogs.
     * @example
     * // Create many AdminAuditLogs
     * const adminAuditLog = await prisma.adminAuditLog.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many AdminAuditLogs and only return the `id`
     * const adminAuditLogWithIdOnly = await prisma.adminAuditLog.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends AdminAuditLogCreateManyAndReturnArgs>(args?: SelectSubset<T, AdminAuditLogCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AdminAuditLogPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a AdminAuditLog.
     * @param {AdminAuditLogDeleteArgs} args - Arguments to delete one AdminAuditLog.
     * @example
     * // Delete one AdminAuditLog
     * const AdminAuditLog = await prisma.adminAuditLog.delete({
     *   where: {
     *     // ... filter to delete one AdminAuditLog
     *   }
     * })
     * 
     */
    delete<T extends AdminAuditLogDeleteArgs>(args: SelectSubset<T, AdminAuditLogDeleteArgs<ExtArgs>>): Prisma__AdminAuditLogClient<$Result.GetResult<Prisma.$AdminAuditLogPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one AdminAuditLog.
     * @param {AdminAuditLogUpdateArgs} args - Arguments to update one AdminAuditLog.
     * @example
     * // Update one AdminAuditLog
     * const adminAuditLog = await prisma.adminAuditLog.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends AdminAuditLogUpdateArgs>(args: SelectSubset<T, AdminAuditLogUpdateArgs<ExtArgs>>): Prisma__AdminAuditLogClient<$Result.GetResult<Prisma.$AdminAuditLogPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more AdminAuditLogs.
     * @param {AdminAuditLogDeleteManyArgs} args - Arguments to filter AdminAuditLogs to delete.
     * @example
     * // Delete a few AdminAuditLogs
     * const { count } = await prisma.adminAuditLog.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends AdminAuditLogDeleteManyArgs>(args?: SelectSubset<T, AdminAuditLogDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more AdminAuditLogs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AdminAuditLogUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many AdminAuditLogs
     * const adminAuditLog = await prisma.adminAuditLog.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends AdminAuditLogUpdateManyArgs>(args: SelectSubset<T, AdminAuditLogUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more AdminAuditLogs and returns the data updated in the database.
     * @param {AdminAuditLogUpdateManyAndReturnArgs} args - Arguments to update many AdminAuditLogs.
     * @example
     * // Update many AdminAuditLogs
     * const adminAuditLog = await prisma.adminAuditLog.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more AdminAuditLogs and only return the `id`
     * const adminAuditLogWithIdOnly = await prisma.adminAuditLog.updateManyAndReturn({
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
    updateManyAndReturn<T extends AdminAuditLogUpdateManyAndReturnArgs>(args: SelectSubset<T, AdminAuditLogUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AdminAuditLogPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one AdminAuditLog.
     * @param {AdminAuditLogUpsertArgs} args - Arguments to update or create a AdminAuditLog.
     * @example
     * // Update or create a AdminAuditLog
     * const adminAuditLog = await prisma.adminAuditLog.upsert({
     *   create: {
     *     // ... data to create a AdminAuditLog
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the AdminAuditLog we want to update
     *   }
     * })
     */
    upsert<T extends AdminAuditLogUpsertArgs>(args: SelectSubset<T, AdminAuditLogUpsertArgs<ExtArgs>>): Prisma__AdminAuditLogClient<$Result.GetResult<Prisma.$AdminAuditLogPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of AdminAuditLogs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AdminAuditLogCountArgs} args - Arguments to filter AdminAuditLogs to count.
     * @example
     * // Count the number of AdminAuditLogs
     * const count = await prisma.adminAuditLog.count({
     *   where: {
     *     // ... the filter for the AdminAuditLogs we want to count
     *   }
     * })
    **/
    count<T extends AdminAuditLogCountArgs>(
      args?: Subset<T, AdminAuditLogCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], AdminAuditLogCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a AdminAuditLog.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AdminAuditLogAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends AdminAuditLogAggregateArgs>(args: Subset<T, AdminAuditLogAggregateArgs>): Prisma.PrismaPromise<GetAdminAuditLogAggregateType<T>>

    /**
     * Group by AdminAuditLog.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AdminAuditLogGroupByArgs} args - Group by arguments.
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
      T extends AdminAuditLogGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: AdminAuditLogGroupByArgs['orderBy'] }
        : { orderBy?: AdminAuditLogGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, AdminAuditLogGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetAdminAuditLogGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the AdminAuditLog model
   */
  readonly fields: AdminAuditLogFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for AdminAuditLog.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__AdminAuditLogClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the AdminAuditLog model
   */
  interface AdminAuditLogFieldRefs {
    readonly id: FieldRef<"AdminAuditLog", 'String'>
    readonly actorId: FieldRef<"AdminAuditLog", 'String'>
    readonly actorRole: FieldRef<"AdminAuditLog", 'String'>
    readonly action: FieldRef<"AdminAuditLog", 'String'>
    readonly targetId: FieldRef<"AdminAuditLog", 'String'>
    readonly reason: FieldRef<"AdminAuditLog", 'String'>
    readonly createdAt: FieldRef<"AdminAuditLog", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * AdminAuditLog findUnique
   */
  export type AdminAuditLogFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AdminAuditLog
     */
    select?: AdminAuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AdminAuditLog
     */
    omit?: AdminAuditLogOmit<ExtArgs> | null
    /**
     * Filter, which AdminAuditLog to fetch.
     */
    where: AdminAuditLogWhereUniqueInput
  }

  /**
   * AdminAuditLog findUniqueOrThrow
   */
  export type AdminAuditLogFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AdminAuditLog
     */
    select?: AdminAuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AdminAuditLog
     */
    omit?: AdminAuditLogOmit<ExtArgs> | null
    /**
     * Filter, which AdminAuditLog to fetch.
     */
    where: AdminAuditLogWhereUniqueInput
  }

  /**
   * AdminAuditLog findFirst
   */
  export type AdminAuditLogFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AdminAuditLog
     */
    select?: AdminAuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AdminAuditLog
     */
    omit?: AdminAuditLogOmit<ExtArgs> | null
    /**
     * Filter, which AdminAuditLog to fetch.
     */
    where?: AdminAuditLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AdminAuditLogs to fetch.
     */
    orderBy?: AdminAuditLogOrderByWithRelationInput | AdminAuditLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for AdminAuditLogs.
     */
    cursor?: AdminAuditLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AdminAuditLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AdminAuditLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of AdminAuditLogs.
     */
    distinct?: AdminAuditLogScalarFieldEnum | AdminAuditLogScalarFieldEnum[]
  }

  /**
   * AdminAuditLog findFirstOrThrow
   */
  export type AdminAuditLogFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AdminAuditLog
     */
    select?: AdminAuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AdminAuditLog
     */
    omit?: AdminAuditLogOmit<ExtArgs> | null
    /**
     * Filter, which AdminAuditLog to fetch.
     */
    where?: AdminAuditLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AdminAuditLogs to fetch.
     */
    orderBy?: AdminAuditLogOrderByWithRelationInput | AdminAuditLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for AdminAuditLogs.
     */
    cursor?: AdminAuditLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AdminAuditLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AdminAuditLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of AdminAuditLogs.
     */
    distinct?: AdminAuditLogScalarFieldEnum | AdminAuditLogScalarFieldEnum[]
  }

  /**
   * AdminAuditLog findMany
   */
  export type AdminAuditLogFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AdminAuditLog
     */
    select?: AdminAuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AdminAuditLog
     */
    omit?: AdminAuditLogOmit<ExtArgs> | null
    /**
     * Filter, which AdminAuditLogs to fetch.
     */
    where?: AdminAuditLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of AdminAuditLogs to fetch.
     */
    orderBy?: AdminAuditLogOrderByWithRelationInput | AdminAuditLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing AdminAuditLogs.
     */
    cursor?: AdminAuditLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` AdminAuditLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` AdminAuditLogs.
     */
    skip?: number
    distinct?: AdminAuditLogScalarFieldEnum | AdminAuditLogScalarFieldEnum[]
  }

  /**
   * AdminAuditLog create
   */
  export type AdminAuditLogCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AdminAuditLog
     */
    select?: AdminAuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AdminAuditLog
     */
    omit?: AdminAuditLogOmit<ExtArgs> | null
    /**
     * The data needed to create a AdminAuditLog.
     */
    data: XOR<AdminAuditLogCreateInput, AdminAuditLogUncheckedCreateInput>
  }

  /**
   * AdminAuditLog createMany
   */
  export type AdminAuditLogCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many AdminAuditLogs.
     */
    data: AdminAuditLogCreateManyInput | AdminAuditLogCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * AdminAuditLog createManyAndReturn
   */
  export type AdminAuditLogCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AdminAuditLog
     */
    select?: AdminAuditLogSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the AdminAuditLog
     */
    omit?: AdminAuditLogOmit<ExtArgs> | null
    /**
     * The data used to create many AdminAuditLogs.
     */
    data: AdminAuditLogCreateManyInput | AdminAuditLogCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * AdminAuditLog update
   */
  export type AdminAuditLogUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AdminAuditLog
     */
    select?: AdminAuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AdminAuditLog
     */
    omit?: AdminAuditLogOmit<ExtArgs> | null
    /**
     * The data needed to update a AdminAuditLog.
     */
    data: XOR<AdminAuditLogUpdateInput, AdminAuditLogUncheckedUpdateInput>
    /**
     * Choose, which AdminAuditLog to update.
     */
    where: AdminAuditLogWhereUniqueInput
  }

  /**
   * AdminAuditLog updateMany
   */
  export type AdminAuditLogUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update AdminAuditLogs.
     */
    data: XOR<AdminAuditLogUpdateManyMutationInput, AdminAuditLogUncheckedUpdateManyInput>
    /**
     * Filter which AdminAuditLogs to update
     */
    where?: AdminAuditLogWhereInput
    /**
     * Limit how many AdminAuditLogs to update.
     */
    limit?: number
  }

  /**
   * AdminAuditLog updateManyAndReturn
   */
  export type AdminAuditLogUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AdminAuditLog
     */
    select?: AdminAuditLogSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the AdminAuditLog
     */
    omit?: AdminAuditLogOmit<ExtArgs> | null
    /**
     * The data used to update AdminAuditLogs.
     */
    data: XOR<AdminAuditLogUpdateManyMutationInput, AdminAuditLogUncheckedUpdateManyInput>
    /**
     * Filter which AdminAuditLogs to update
     */
    where?: AdminAuditLogWhereInput
    /**
     * Limit how many AdminAuditLogs to update.
     */
    limit?: number
  }

  /**
   * AdminAuditLog upsert
   */
  export type AdminAuditLogUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AdminAuditLog
     */
    select?: AdminAuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AdminAuditLog
     */
    omit?: AdminAuditLogOmit<ExtArgs> | null
    /**
     * The filter to search for the AdminAuditLog to update in case it exists.
     */
    where: AdminAuditLogWhereUniqueInput
    /**
     * In case the AdminAuditLog found by the `where` argument doesn't exist, create a new AdminAuditLog with this data.
     */
    create: XOR<AdminAuditLogCreateInput, AdminAuditLogUncheckedCreateInput>
    /**
     * In case the AdminAuditLog was found with the provided `where` argument, update it with this data.
     */
    update: XOR<AdminAuditLogUpdateInput, AdminAuditLogUncheckedUpdateInput>
  }

  /**
   * AdminAuditLog delete
   */
  export type AdminAuditLogDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AdminAuditLog
     */
    select?: AdminAuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AdminAuditLog
     */
    omit?: AdminAuditLogOmit<ExtArgs> | null
    /**
     * Filter which AdminAuditLog to delete.
     */
    where: AdminAuditLogWhereUniqueInput
  }

  /**
   * AdminAuditLog deleteMany
   */
  export type AdminAuditLogDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which AdminAuditLogs to delete
     */
    where?: AdminAuditLogWhereInput
    /**
     * Limit how many AdminAuditLogs to delete.
     */
    limit?: number
  }

  /**
   * AdminAuditLog without action
   */
  export type AdminAuditLogDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the AdminAuditLog
     */
    select?: AdminAuditLogSelect<ExtArgs> | null
    /**
     * Omit specific fields from the AdminAuditLog
     */
    omit?: AdminAuditLogOmit<ExtArgs> | null
  }


  /**
   * Model TrustOperation
   */

  export type AggregateTrustOperation = {
    _count: TrustOperationCountAggregateOutputType | null
    _min: TrustOperationMinAggregateOutputType | null
    _max: TrustOperationMaxAggregateOutputType | null
  }

  export type TrustOperationMinAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    resourceId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type TrustOperationMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    resourceId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type TrustOperationCountAggregateOutputType = {
    id: number
    userId: number
    idempotencyKey: number
    resourceId: number
    action: number
    createdAt: number
    _all: number
  }


  export type TrustOperationMinAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    resourceId?: true
    action?: true
    createdAt?: true
  }

  export type TrustOperationMaxAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    resourceId?: true
    action?: true
    createdAt?: true
  }

  export type TrustOperationCountAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    resourceId?: true
    action?: true
    createdAt?: true
    _all?: true
  }

  export type TrustOperationAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which TrustOperation to aggregate.
     */
    where?: TrustOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of TrustOperations to fetch.
     */
    orderBy?: TrustOperationOrderByWithRelationInput | TrustOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: TrustOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` TrustOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` TrustOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned TrustOperations
    **/
    _count?: true | TrustOperationCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: TrustOperationMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: TrustOperationMaxAggregateInputType
  }

  export type GetTrustOperationAggregateType<T extends TrustOperationAggregateArgs> = {
        [P in keyof T & keyof AggregateTrustOperation]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateTrustOperation[P]>
      : GetScalarType<T[P], AggregateTrustOperation[P]>
  }




  export type TrustOperationGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: TrustOperationWhereInput
    orderBy?: TrustOperationOrderByWithAggregationInput | TrustOperationOrderByWithAggregationInput[]
    by: TrustOperationScalarFieldEnum[] | TrustOperationScalarFieldEnum
    having?: TrustOperationScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: TrustOperationCountAggregateInputType | true
    _min?: TrustOperationMinAggregateInputType
    _max?: TrustOperationMaxAggregateInputType
  }

  export type TrustOperationGroupByOutputType = {
    id: string
    userId: string
    idempotencyKey: string
    resourceId: string
    action: string
    createdAt: Date
    _count: TrustOperationCountAggregateOutputType | null
    _min: TrustOperationMinAggregateOutputType | null
    _max: TrustOperationMaxAggregateOutputType | null
  }

  type GetTrustOperationGroupByPayload<T extends TrustOperationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<TrustOperationGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof TrustOperationGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], TrustOperationGroupByOutputType[P]>
            : GetScalarType<T[P], TrustOperationGroupByOutputType[P]>
        }
      >
    >


  export type TrustOperationSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    resourceId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["trustOperation"]>

  export type TrustOperationSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    resourceId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["trustOperation"]>

  export type TrustOperationSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    resourceId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["trustOperation"]>

  export type TrustOperationSelectScalar = {
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    resourceId?: boolean
    action?: boolean
    createdAt?: boolean
  }

  export type TrustOperationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "idempotencyKey" | "resourceId" | "action" | "createdAt", ExtArgs["result"]["trustOperation"]>

  export type $TrustOperationPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "TrustOperation"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      idempotencyKey: string
      resourceId: string
      action: string
      createdAt: Date
    }, ExtArgs["result"]["trustOperation"]>
    composites: {}
  }

  type TrustOperationGetPayload<S extends boolean | null | undefined | TrustOperationDefaultArgs> = $Result.GetResult<Prisma.$TrustOperationPayload, S>

  type TrustOperationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<TrustOperationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: TrustOperationCountAggregateInputType | true
    }

  export interface TrustOperationDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['TrustOperation'], meta: { name: 'TrustOperation' } }
    /**
     * Find zero or one TrustOperation that matches the filter.
     * @param {TrustOperationFindUniqueArgs} args - Arguments to find a TrustOperation
     * @example
     * // Get one TrustOperation
     * const trustOperation = await prisma.trustOperation.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends TrustOperationFindUniqueArgs>(args: SelectSubset<T, TrustOperationFindUniqueArgs<ExtArgs>>): Prisma__TrustOperationClient<$Result.GetResult<Prisma.$TrustOperationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one TrustOperation that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {TrustOperationFindUniqueOrThrowArgs} args - Arguments to find a TrustOperation
     * @example
     * // Get one TrustOperation
     * const trustOperation = await prisma.trustOperation.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends TrustOperationFindUniqueOrThrowArgs>(args: SelectSubset<T, TrustOperationFindUniqueOrThrowArgs<ExtArgs>>): Prisma__TrustOperationClient<$Result.GetResult<Prisma.$TrustOperationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first TrustOperation that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {TrustOperationFindFirstArgs} args - Arguments to find a TrustOperation
     * @example
     * // Get one TrustOperation
     * const trustOperation = await prisma.trustOperation.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends TrustOperationFindFirstArgs>(args?: SelectSubset<T, TrustOperationFindFirstArgs<ExtArgs>>): Prisma__TrustOperationClient<$Result.GetResult<Prisma.$TrustOperationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first TrustOperation that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {TrustOperationFindFirstOrThrowArgs} args - Arguments to find a TrustOperation
     * @example
     * // Get one TrustOperation
     * const trustOperation = await prisma.trustOperation.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends TrustOperationFindFirstOrThrowArgs>(args?: SelectSubset<T, TrustOperationFindFirstOrThrowArgs<ExtArgs>>): Prisma__TrustOperationClient<$Result.GetResult<Prisma.$TrustOperationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more TrustOperations that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {TrustOperationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all TrustOperations
     * const trustOperations = await prisma.trustOperation.findMany()
     * 
     * // Get first 10 TrustOperations
     * const trustOperations = await prisma.trustOperation.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const trustOperationWithIdOnly = await prisma.trustOperation.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends TrustOperationFindManyArgs>(args?: SelectSubset<T, TrustOperationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$TrustOperationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a TrustOperation.
     * @param {TrustOperationCreateArgs} args - Arguments to create a TrustOperation.
     * @example
     * // Create one TrustOperation
     * const TrustOperation = await prisma.trustOperation.create({
     *   data: {
     *     // ... data to create a TrustOperation
     *   }
     * })
     * 
     */
    create<T extends TrustOperationCreateArgs>(args: SelectSubset<T, TrustOperationCreateArgs<ExtArgs>>): Prisma__TrustOperationClient<$Result.GetResult<Prisma.$TrustOperationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many TrustOperations.
     * @param {TrustOperationCreateManyArgs} args - Arguments to create many TrustOperations.
     * @example
     * // Create many TrustOperations
     * const trustOperation = await prisma.trustOperation.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends TrustOperationCreateManyArgs>(args?: SelectSubset<T, TrustOperationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many TrustOperations and returns the data saved in the database.
     * @param {TrustOperationCreateManyAndReturnArgs} args - Arguments to create many TrustOperations.
     * @example
     * // Create many TrustOperations
     * const trustOperation = await prisma.trustOperation.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many TrustOperations and only return the `id`
     * const trustOperationWithIdOnly = await prisma.trustOperation.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends TrustOperationCreateManyAndReturnArgs>(args?: SelectSubset<T, TrustOperationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$TrustOperationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a TrustOperation.
     * @param {TrustOperationDeleteArgs} args - Arguments to delete one TrustOperation.
     * @example
     * // Delete one TrustOperation
     * const TrustOperation = await prisma.trustOperation.delete({
     *   where: {
     *     // ... filter to delete one TrustOperation
     *   }
     * })
     * 
     */
    delete<T extends TrustOperationDeleteArgs>(args: SelectSubset<T, TrustOperationDeleteArgs<ExtArgs>>): Prisma__TrustOperationClient<$Result.GetResult<Prisma.$TrustOperationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one TrustOperation.
     * @param {TrustOperationUpdateArgs} args - Arguments to update one TrustOperation.
     * @example
     * // Update one TrustOperation
     * const trustOperation = await prisma.trustOperation.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends TrustOperationUpdateArgs>(args: SelectSubset<T, TrustOperationUpdateArgs<ExtArgs>>): Prisma__TrustOperationClient<$Result.GetResult<Prisma.$TrustOperationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more TrustOperations.
     * @param {TrustOperationDeleteManyArgs} args - Arguments to filter TrustOperations to delete.
     * @example
     * // Delete a few TrustOperations
     * const { count } = await prisma.trustOperation.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends TrustOperationDeleteManyArgs>(args?: SelectSubset<T, TrustOperationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more TrustOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {TrustOperationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many TrustOperations
     * const trustOperation = await prisma.trustOperation.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends TrustOperationUpdateManyArgs>(args: SelectSubset<T, TrustOperationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more TrustOperations and returns the data updated in the database.
     * @param {TrustOperationUpdateManyAndReturnArgs} args - Arguments to update many TrustOperations.
     * @example
     * // Update many TrustOperations
     * const trustOperation = await prisma.trustOperation.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more TrustOperations and only return the `id`
     * const trustOperationWithIdOnly = await prisma.trustOperation.updateManyAndReturn({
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
    updateManyAndReturn<T extends TrustOperationUpdateManyAndReturnArgs>(args: SelectSubset<T, TrustOperationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$TrustOperationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one TrustOperation.
     * @param {TrustOperationUpsertArgs} args - Arguments to update or create a TrustOperation.
     * @example
     * // Update or create a TrustOperation
     * const trustOperation = await prisma.trustOperation.upsert({
     *   create: {
     *     // ... data to create a TrustOperation
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the TrustOperation we want to update
     *   }
     * })
     */
    upsert<T extends TrustOperationUpsertArgs>(args: SelectSubset<T, TrustOperationUpsertArgs<ExtArgs>>): Prisma__TrustOperationClient<$Result.GetResult<Prisma.$TrustOperationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of TrustOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {TrustOperationCountArgs} args - Arguments to filter TrustOperations to count.
     * @example
     * // Count the number of TrustOperations
     * const count = await prisma.trustOperation.count({
     *   where: {
     *     // ... the filter for the TrustOperations we want to count
     *   }
     * })
    **/
    count<T extends TrustOperationCountArgs>(
      args?: Subset<T, TrustOperationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], TrustOperationCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a TrustOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {TrustOperationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends TrustOperationAggregateArgs>(args: Subset<T, TrustOperationAggregateArgs>): Prisma.PrismaPromise<GetTrustOperationAggregateType<T>>

    /**
     * Group by TrustOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {TrustOperationGroupByArgs} args - Group by arguments.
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
      T extends TrustOperationGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: TrustOperationGroupByArgs['orderBy'] }
        : { orderBy?: TrustOperationGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, TrustOperationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetTrustOperationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the TrustOperation model
   */
  readonly fields: TrustOperationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for TrustOperation.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__TrustOperationClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the TrustOperation model
   */
  interface TrustOperationFieldRefs {
    readonly id: FieldRef<"TrustOperation", 'String'>
    readonly userId: FieldRef<"TrustOperation", 'String'>
    readonly idempotencyKey: FieldRef<"TrustOperation", 'String'>
    readonly resourceId: FieldRef<"TrustOperation", 'String'>
    readonly action: FieldRef<"TrustOperation", 'String'>
    readonly createdAt: FieldRef<"TrustOperation", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * TrustOperation findUnique
   */
  export type TrustOperationFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TrustOperation
     */
    select?: TrustOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TrustOperation
     */
    omit?: TrustOperationOmit<ExtArgs> | null
    /**
     * Filter, which TrustOperation to fetch.
     */
    where: TrustOperationWhereUniqueInput
  }

  /**
   * TrustOperation findUniqueOrThrow
   */
  export type TrustOperationFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TrustOperation
     */
    select?: TrustOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TrustOperation
     */
    omit?: TrustOperationOmit<ExtArgs> | null
    /**
     * Filter, which TrustOperation to fetch.
     */
    where: TrustOperationWhereUniqueInput
  }

  /**
   * TrustOperation findFirst
   */
  export type TrustOperationFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TrustOperation
     */
    select?: TrustOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TrustOperation
     */
    omit?: TrustOperationOmit<ExtArgs> | null
    /**
     * Filter, which TrustOperation to fetch.
     */
    where?: TrustOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of TrustOperations to fetch.
     */
    orderBy?: TrustOperationOrderByWithRelationInput | TrustOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for TrustOperations.
     */
    cursor?: TrustOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` TrustOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` TrustOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of TrustOperations.
     */
    distinct?: TrustOperationScalarFieldEnum | TrustOperationScalarFieldEnum[]
  }

  /**
   * TrustOperation findFirstOrThrow
   */
  export type TrustOperationFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TrustOperation
     */
    select?: TrustOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TrustOperation
     */
    omit?: TrustOperationOmit<ExtArgs> | null
    /**
     * Filter, which TrustOperation to fetch.
     */
    where?: TrustOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of TrustOperations to fetch.
     */
    orderBy?: TrustOperationOrderByWithRelationInput | TrustOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for TrustOperations.
     */
    cursor?: TrustOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` TrustOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` TrustOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of TrustOperations.
     */
    distinct?: TrustOperationScalarFieldEnum | TrustOperationScalarFieldEnum[]
  }

  /**
   * TrustOperation findMany
   */
  export type TrustOperationFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TrustOperation
     */
    select?: TrustOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TrustOperation
     */
    omit?: TrustOperationOmit<ExtArgs> | null
    /**
     * Filter, which TrustOperations to fetch.
     */
    where?: TrustOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of TrustOperations to fetch.
     */
    orderBy?: TrustOperationOrderByWithRelationInput | TrustOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing TrustOperations.
     */
    cursor?: TrustOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` TrustOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` TrustOperations.
     */
    skip?: number
    distinct?: TrustOperationScalarFieldEnum | TrustOperationScalarFieldEnum[]
  }

  /**
   * TrustOperation create
   */
  export type TrustOperationCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TrustOperation
     */
    select?: TrustOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TrustOperation
     */
    omit?: TrustOperationOmit<ExtArgs> | null
    /**
     * The data needed to create a TrustOperation.
     */
    data: XOR<TrustOperationCreateInput, TrustOperationUncheckedCreateInput>
  }

  /**
   * TrustOperation createMany
   */
  export type TrustOperationCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many TrustOperations.
     */
    data: TrustOperationCreateManyInput | TrustOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * TrustOperation createManyAndReturn
   */
  export type TrustOperationCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TrustOperation
     */
    select?: TrustOperationSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the TrustOperation
     */
    omit?: TrustOperationOmit<ExtArgs> | null
    /**
     * The data used to create many TrustOperations.
     */
    data: TrustOperationCreateManyInput | TrustOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * TrustOperation update
   */
  export type TrustOperationUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TrustOperation
     */
    select?: TrustOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TrustOperation
     */
    omit?: TrustOperationOmit<ExtArgs> | null
    /**
     * The data needed to update a TrustOperation.
     */
    data: XOR<TrustOperationUpdateInput, TrustOperationUncheckedUpdateInput>
    /**
     * Choose, which TrustOperation to update.
     */
    where: TrustOperationWhereUniqueInput
  }

  /**
   * TrustOperation updateMany
   */
  export type TrustOperationUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update TrustOperations.
     */
    data: XOR<TrustOperationUpdateManyMutationInput, TrustOperationUncheckedUpdateManyInput>
    /**
     * Filter which TrustOperations to update
     */
    where?: TrustOperationWhereInput
    /**
     * Limit how many TrustOperations to update.
     */
    limit?: number
  }

  /**
   * TrustOperation updateManyAndReturn
   */
  export type TrustOperationUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TrustOperation
     */
    select?: TrustOperationSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the TrustOperation
     */
    omit?: TrustOperationOmit<ExtArgs> | null
    /**
     * The data used to update TrustOperations.
     */
    data: XOR<TrustOperationUpdateManyMutationInput, TrustOperationUncheckedUpdateManyInput>
    /**
     * Filter which TrustOperations to update
     */
    where?: TrustOperationWhereInput
    /**
     * Limit how many TrustOperations to update.
     */
    limit?: number
  }

  /**
   * TrustOperation upsert
   */
  export type TrustOperationUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TrustOperation
     */
    select?: TrustOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TrustOperation
     */
    omit?: TrustOperationOmit<ExtArgs> | null
    /**
     * The filter to search for the TrustOperation to update in case it exists.
     */
    where: TrustOperationWhereUniqueInput
    /**
     * In case the TrustOperation found by the `where` argument doesn't exist, create a new TrustOperation with this data.
     */
    create: XOR<TrustOperationCreateInput, TrustOperationUncheckedCreateInput>
    /**
     * In case the TrustOperation was found with the provided `where` argument, update it with this data.
     */
    update: XOR<TrustOperationUpdateInput, TrustOperationUncheckedUpdateInput>
  }

  /**
   * TrustOperation delete
   */
  export type TrustOperationDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TrustOperation
     */
    select?: TrustOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TrustOperation
     */
    omit?: TrustOperationOmit<ExtArgs> | null
    /**
     * Filter which TrustOperation to delete.
     */
    where: TrustOperationWhereUniqueInput
  }

  /**
   * TrustOperation deleteMany
   */
  export type TrustOperationDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which TrustOperations to delete
     */
    where?: TrustOperationWhereInput
    /**
     * Limit how many TrustOperations to delete.
     */
    limit?: number
  }

  /**
   * TrustOperation without action
   */
  export type TrustOperationDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TrustOperation
     */
    select?: TrustOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TrustOperation
     */
    omit?: TrustOperationOmit<ExtArgs> | null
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


  export const SafetyReportScalarFieldEnum: {
    id: 'id',
    reporterId: 'reporterId',
    targetType: 'targetType',
    targetId: 'targetId',
    category: 'category',
    details: 'details',
    status: 'status',
    reviewerId: 'reviewerId',
    resolution: 'resolution',
    createdAt: 'createdAt',
    resolvedAt: 'resolvedAt'
  };

  export type SafetyReportScalarFieldEnum = (typeof SafetyReportScalarFieldEnum)[keyof typeof SafetyReportScalarFieldEnum]


  export const SafetyAppealScalarFieldEnum: {
    id: 'id',
    reportId: 'reportId',
    userId: 'userId',
    statement: 'statement',
    status: 'status',
    createdAt: 'createdAt'
  };

  export type SafetyAppealScalarFieldEnum = (typeof SafetyAppealScalarFieldEnum)[keyof typeof SafetyAppealScalarFieldEnum]


  export const PrivacySettingsScalarFieldEnum: {
    userId: 'userId',
    ageYears: 'ageYears',
    isTeen: 'isTeen',
    privateAccount: 'privateAccount',
    allowStrangerDms: 'allowStrangerDms',
    watchInvitePolicy: 'watchInvitePolicy',
    personalizedAds: 'personalizedAds',
    sensitiveContentFilter: 'sensitiveContentFilter',
    updatedAt: 'updatedAt'
  };

  export type PrivacySettingsScalarFieldEnum = (typeof PrivacySettingsScalarFieldEnum)[keyof typeof PrivacySettingsScalarFieldEnum]


  export const DataRightSagaScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    kind: 'kind',
    status: 'status',
    bundleUrl: 'bundleUrl',
    scheduledAt: 'scheduledAt',
    completedAt: 'completedAt',
    createdAt: 'createdAt'
  };

  export type DataRightSagaScalarFieldEnum = (typeof DataRightSagaScalarFieldEnum)[keyof typeof DataRightSagaScalarFieldEnum]


  export const AdminAuditLogScalarFieldEnum: {
    id: 'id',
    actorId: 'actorId',
    actorRole: 'actorRole',
    action: 'action',
    targetId: 'targetId',
    reason: 'reason',
    createdAt: 'createdAt'
  };

  export type AdminAuditLogScalarFieldEnum = (typeof AdminAuditLogScalarFieldEnum)[keyof typeof AdminAuditLogScalarFieldEnum]


  export const TrustOperationScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    idempotencyKey: 'idempotencyKey',
    resourceId: 'resourceId',
    action: 'action',
    createdAt: 'createdAt'
  };

  export type TrustOperationScalarFieldEnum = (typeof TrustOperationScalarFieldEnum)[keyof typeof TrustOperationScalarFieldEnum]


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
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'DateTime[]'
   */
  export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>
    


  /**
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'Int[]'
   */
  export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>
    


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
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>
    


  /**
   * Reference to a field of type 'Float[]'
   */
  export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float[]'>
    
  /**
   * Deep Input Types
   */


  export type SafetyReportWhereInput = {
    AND?: SafetyReportWhereInput | SafetyReportWhereInput[]
    OR?: SafetyReportWhereInput[]
    NOT?: SafetyReportWhereInput | SafetyReportWhereInput[]
    id?: UuidFilter<"SafetyReport"> | string
    reporterId?: UuidFilter<"SafetyReport"> | string
    targetType?: StringFilter<"SafetyReport"> | string
    targetId?: UuidFilter<"SafetyReport"> | string
    category?: StringFilter<"SafetyReport"> | string
    details?: StringFilter<"SafetyReport"> | string
    status?: StringFilter<"SafetyReport"> | string
    reviewerId?: UuidNullableFilter<"SafetyReport"> | string | null
    resolution?: StringNullableFilter<"SafetyReport"> | string | null
    createdAt?: DateTimeFilter<"SafetyReport"> | Date | string
    resolvedAt?: DateTimeNullableFilter<"SafetyReport"> | Date | string | null
    appeals?: SafetyAppealListRelationFilter
  }

  export type SafetyReportOrderByWithRelationInput = {
    id?: SortOrder
    reporterId?: SortOrder
    targetType?: SortOrder
    targetId?: SortOrder
    category?: SortOrder
    details?: SortOrder
    status?: SortOrder
    reviewerId?: SortOrderInput | SortOrder
    resolution?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    resolvedAt?: SortOrderInput | SortOrder
    appeals?: SafetyAppealOrderByRelationAggregateInput
  }

  export type SafetyReportWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: SafetyReportWhereInput | SafetyReportWhereInput[]
    OR?: SafetyReportWhereInput[]
    NOT?: SafetyReportWhereInput | SafetyReportWhereInput[]
    reporterId?: UuidFilter<"SafetyReport"> | string
    targetType?: StringFilter<"SafetyReport"> | string
    targetId?: UuidFilter<"SafetyReport"> | string
    category?: StringFilter<"SafetyReport"> | string
    details?: StringFilter<"SafetyReport"> | string
    status?: StringFilter<"SafetyReport"> | string
    reviewerId?: UuidNullableFilter<"SafetyReport"> | string | null
    resolution?: StringNullableFilter<"SafetyReport"> | string | null
    createdAt?: DateTimeFilter<"SafetyReport"> | Date | string
    resolvedAt?: DateTimeNullableFilter<"SafetyReport"> | Date | string | null
    appeals?: SafetyAppealListRelationFilter
  }, "id">

  export type SafetyReportOrderByWithAggregationInput = {
    id?: SortOrder
    reporterId?: SortOrder
    targetType?: SortOrder
    targetId?: SortOrder
    category?: SortOrder
    details?: SortOrder
    status?: SortOrder
    reviewerId?: SortOrderInput | SortOrder
    resolution?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    resolvedAt?: SortOrderInput | SortOrder
    _count?: SafetyReportCountOrderByAggregateInput
    _max?: SafetyReportMaxOrderByAggregateInput
    _min?: SafetyReportMinOrderByAggregateInput
  }

  export type SafetyReportScalarWhereWithAggregatesInput = {
    AND?: SafetyReportScalarWhereWithAggregatesInput | SafetyReportScalarWhereWithAggregatesInput[]
    OR?: SafetyReportScalarWhereWithAggregatesInput[]
    NOT?: SafetyReportScalarWhereWithAggregatesInput | SafetyReportScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"SafetyReport"> | string
    reporterId?: UuidWithAggregatesFilter<"SafetyReport"> | string
    targetType?: StringWithAggregatesFilter<"SafetyReport"> | string
    targetId?: UuidWithAggregatesFilter<"SafetyReport"> | string
    category?: StringWithAggregatesFilter<"SafetyReport"> | string
    details?: StringWithAggregatesFilter<"SafetyReport"> | string
    status?: StringWithAggregatesFilter<"SafetyReport"> | string
    reviewerId?: UuidNullableWithAggregatesFilter<"SafetyReport"> | string | null
    resolution?: StringNullableWithAggregatesFilter<"SafetyReport"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"SafetyReport"> | Date | string
    resolvedAt?: DateTimeNullableWithAggregatesFilter<"SafetyReport"> | Date | string | null
  }

  export type SafetyAppealWhereInput = {
    AND?: SafetyAppealWhereInput | SafetyAppealWhereInput[]
    OR?: SafetyAppealWhereInput[]
    NOT?: SafetyAppealWhereInput | SafetyAppealWhereInput[]
    id?: UuidFilter<"SafetyAppeal"> | string
    reportId?: UuidFilter<"SafetyAppeal"> | string
    userId?: UuidFilter<"SafetyAppeal"> | string
    statement?: StringFilter<"SafetyAppeal"> | string
    status?: StringFilter<"SafetyAppeal"> | string
    createdAt?: DateTimeFilter<"SafetyAppeal"> | Date | string
    report?: XOR<SafetyReportScalarRelationFilter, SafetyReportWhereInput>
  }

  export type SafetyAppealOrderByWithRelationInput = {
    id?: SortOrder
    reportId?: SortOrder
    userId?: SortOrder
    statement?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
    report?: SafetyReportOrderByWithRelationInput
  }

  export type SafetyAppealWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: SafetyAppealWhereInput | SafetyAppealWhereInput[]
    OR?: SafetyAppealWhereInput[]
    NOT?: SafetyAppealWhereInput | SafetyAppealWhereInput[]
    reportId?: UuidFilter<"SafetyAppeal"> | string
    userId?: UuidFilter<"SafetyAppeal"> | string
    statement?: StringFilter<"SafetyAppeal"> | string
    status?: StringFilter<"SafetyAppeal"> | string
    createdAt?: DateTimeFilter<"SafetyAppeal"> | Date | string
    report?: XOR<SafetyReportScalarRelationFilter, SafetyReportWhereInput>
  }, "id">

  export type SafetyAppealOrderByWithAggregationInput = {
    id?: SortOrder
    reportId?: SortOrder
    userId?: SortOrder
    statement?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
    _count?: SafetyAppealCountOrderByAggregateInput
    _max?: SafetyAppealMaxOrderByAggregateInput
    _min?: SafetyAppealMinOrderByAggregateInput
  }

  export type SafetyAppealScalarWhereWithAggregatesInput = {
    AND?: SafetyAppealScalarWhereWithAggregatesInput | SafetyAppealScalarWhereWithAggregatesInput[]
    OR?: SafetyAppealScalarWhereWithAggregatesInput[]
    NOT?: SafetyAppealScalarWhereWithAggregatesInput | SafetyAppealScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"SafetyAppeal"> | string
    reportId?: UuidWithAggregatesFilter<"SafetyAppeal"> | string
    userId?: UuidWithAggregatesFilter<"SafetyAppeal"> | string
    statement?: StringWithAggregatesFilter<"SafetyAppeal"> | string
    status?: StringWithAggregatesFilter<"SafetyAppeal"> | string
    createdAt?: DateTimeWithAggregatesFilter<"SafetyAppeal"> | Date | string
  }

  export type PrivacySettingsWhereInput = {
    AND?: PrivacySettingsWhereInput | PrivacySettingsWhereInput[]
    OR?: PrivacySettingsWhereInput[]
    NOT?: PrivacySettingsWhereInput | PrivacySettingsWhereInput[]
    userId?: UuidFilter<"PrivacySettings"> | string
    ageYears?: IntFilter<"PrivacySettings"> | number
    isTeen?: BoolFilter<"PrivacySettings"> | boolean
    privateAccount?: BoolFilter<"PrivacySettings"> | boolean
    allowStrangerDms?: BoolFilter<"PrivacySettings"> | boolean
    watchInvitePolicy?: StringFilter<"PrivacySettings"> | string
    personalizedAds?: BoolFilter<"PrivacySettings"> | boolean
    sensitiveContentFilter?: StringFilter<"PrivacySettings"> | string
    updatedAt?: DateTimeFilter<"PrivacySettings"> | Date | string
  }

  export type PrivacySettingsOrderByWithRelationInput = {
    userId?: SortOrder
    ageYears?: SortOrder
    isTeen?: SortOrder
    privateAccount?: SortOrder
    allowStrangerDms?: SortOrder
    watchInvitePolicy?: SortOrder
    personalizedAds?: SortOrder
    sensitiveContentFilter?: SortOrder
    updatedAt?: SortOrder
  }

  export type PrivacySettingsWhereUniqueInput = Prisma.AtLeast<{
    userId?: string
    AND?: PrivacySettingsWhereInput | PrivacySettingsWhereInput[]
    OR?: PrivacySettingsWhereInput[]
    NOT?: PrivacySettingsWhereInput | PrivacySettingsWhereInput[]
    ageYears?: IntFilter<"PrivacySettings"> | number
    isTeen?: BoolFilter<"PrivacySettings"> | boolean
    privateAccount?: BoolFilter<"PrivacySettings"> | boolean
    allowStrangerDms?: BoolFilter<"PrivacySettings"> | boolean
    watchInvitePolicy?: StringFilter<"PrivacySettings"> | string
    personalizedAds?: BoolFilter<"PrivacySettings"> | boolean
    sensitiveContentFilter?: StringFilter<"PrivacySettings"> | string
    updatedAt?: DateTimeFilter<"PrivacySettings"> | Date | string
  }, "userId">

  export type PrivacySettingsOrderByWithAggregationInput = {
    userId?: SortOrder
    ageYears?: SortOrder
    isTeen?: SortOrder
    privateAccount?: SortOrder
    allowStrangerDms?: SortOrder
    watchInvitePolicy?: SortOrder
    personalizedAds?: SortOrder
    sensitiveContentFilter?: SortOrder
    updatedAt?: SortOrder
    _count?: PrivacySettingsCountOrderByAggregateInput
    _avg?: PrivacySettingsAvgOrderByAggregateInput
    _max?: PrivacySettingsMaxOrderByAggregateInput
    _min?: PrivacySettingsMinOrderByAggregateInput
    _sum?: PrivacySettingsSumOrderByAggregateInput
  }

  export type PrivacySettingsScalarWhereWithAggregatesInput = {
    AND?: PrivacySettingsScalarWhereWithAggregatesInput | PrivacySettingsScalarWhereWithAggregatesInput[]
    OR?: PrivacySettingsScalarWhereWithAggregatesInput[]
    NOT?: PrivacySettingsScalarWhereWithAggregatesInput | PrivacySettingsScalarWhereWithAggregatesInput[]
    userId?: UuidWithAggregatesFilter<"PrivacySettings"> | string
    ageYears?: IntWithAggregatesFilter<"PrivacySettings"> | number
    isTeen?: BoolWithAggregatesFilter<"PrivacySettings"> | boolean
    privateAccount?: BoolWithAggregatesFilter<"PrivacySettings"> | boolean
    allowStrangerDms?: BoolWithAggregatesFilter<"PrivacySettings"> | boolean
    watchInvitePolicy?: StringWithAggregatesFilter<"PrivacySettings"> | string
    personalizedAds?: BoolWithAggregatesFilter<"PrivacySettings"> | boolean
    sensitiveContentFilter?: StringWithAggregatesFilter<"PrivacySettings"> | string
    updatedAt?: DateTimeWithAggregatesFilter<"PrivacySettings"> | Date | string
  }

  export type DataRightSagaWhereInput = {
    AND?: DataRightSagaWhereInput | DataRightSagaWhereInput[]
    OR?: DataRightSagaWhereInput[]
    NOT?: DataRightSagaWhereInput | DataRightSagaWhereInput[]
    id?: UuidFilter<"DataRightSaga"> | string
    userId?: UuidFilter<"DataRightSaga"> | string
    kind?: StringFilter<"DataRightSaga"> | string
    status?: StringFilter<"DataRightSaga"> | string
    bundleUrl?: StringNullableFilter<"DataRightSaga"> | string | null
    scheduledAt?: DateTimeNullableFilter<"DataRightSaga"> | Date | string | null
    completedAt?: DateTimeNullableFilter<"DataRightSaga"> | Date | string | null
    createdAt?: DateTimeFilter<"DataRightSaga"> | Date | string
  }

  export type DataRightSagaOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    kind?: SortOrder
    status?: SortOrder
    bundleUrl?: SortOrderInput | SortOrder
    scheduledAt?: SortOrderInput | SortOrder
    completedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
  }

  export type DataRightSagaWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: DataRightSagaWhereInput | DataRightSagaWhereInput[]
    OR?: DataRightSagaWhereInput[]
    NOT?: DataRightSagaWhereInput | DataRightSagaWhereInput[]
    userId?: UuidFilter<"DataRightSaga"> | string
    kind?: StringFilter<"DataRightSaga"> | string
    status?: StringFilter<"DataRightSaga"> | string
    bundleUrl?: StringNullableFilter<"DataRightSaga"> | string | null
    scheduledAt?: DateTimeNullableFilter<"DataRightSaga"> | Date | string | null
    completedAt?: DateTimeNullableFilter<"DataRightSaga"> | Date | string | null
    createdAt?: DateTimeFilter<"DataRightSaga"> | Date | string
  }, "id">

  export type DataRightSagaOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    kind?: SortOrder
    status?: SortOrder
    bundleUrl?: SortOrderInput | SortOrder
    scheduledAt?: SortOrderInput | SortOrder
    completedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    _count?: DataRightSagaCountOrderByAggregateInput
    _max?: DataRightSagaMaxOrderByAggregateInput
    _min?: DataRightSagaMinOrderByAggregateInput
  }

  export type DataRightSagaScalarWhereWithAggregatesInput = {
    AND?: DataRightSagaScalarWhereWithAggregatesInput | DataRightSagaScalarWhereWithAggregatesInput[]
    OR?: DataRightSagaScalarWhereWithAggregatesInput[]
    NOT?: DataRightSagaScalarWhereWithAggregatesInput | DataRightSagaScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"DataRightSaga"> | string
    userId?: UuidWithAggregatesFilter<"DataRightSaga"> | string
    kind?: StringWithAggregatesFilter<"DataRightSaga"> | string
    status?: StringWithAggregatesFilter<"DataRightSaga"> | string
    bundleUrl?: StringNullableWithAggregatesFilter<"DataRightSaga"> | string | null
    scheduledAt?: DateTimeNullableWithAggregatesFilter<"DataRightSaga"> | Date | string | null
    completedAt?: DateTimeNullableWithAggregatesFilter<"DataRightSaga"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"DataRightSaga"> | Date | string
  }

  export type AdminAuditLogWhereInput = {
    AND?: AdminAuditLogWhereInput | AdminAuditLogWhereInput[]
    OR?: AdminAuditLogWhereInput[]
    NOT?: AdminAuditLogWhereInput | AdminAuditLogWhereInput[]
    id?: UuidFilter<"AdminAuditLog"> | string
    actorId?: UuidFilter<"AdminAuditLog"> | string
    actorRole?: StringFilter<"AdminAuditLog"> | string
    action?: StringFilter<"AdminAuditLog"> | string
    targetId?: UuidFilter<"AdminAuditLog"> | string
    reason?: StringFilter<"AdminAuditLog"> | string
    createdAt?: DateTimeFilter<"AdminAuditLog"> | Date | string
  }

  export type AdminAuditLogOrderByWithRelationInput = {
    id?: SortOrder
    actorId?: SortOrder
    actorRole?: SortOrder
    action?: SortOrder
    targetId?: SortOrder
    reason?: SortOrder
    createdAt?: SortOrder
  }

  export type AdminAuditLogWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: AdminAuditLogWhereInput | AdminAuditLogWhereInput[]
    OR?: AdminAuditLogWhereInput[]
    NOT?: AdminAuditLogWhereInput | AdminAuditLogWhereInput[]
    actorId?: UuidFilter<"AdminAuditLog"> | string
    actorRole?: StringFilter<"AdminAuditLog"> | string
    action?: StringFilter<"AdminAuditLog"> | string
    targetId?: UuidFilter<"AdminAuditLog"> | string
    reason?: StringFilter<"AdminAuditLog"> | string
    createdAt?: DateTimeFilter<"AdminAuditLog"> | Date | string
  }, "id">

  export type AdminAuditLogOrderByWithAggregationInput = {
    id?: SortOrder
    actorId?: SortOrder
    actorRole?: SortOrder
    action?: SortOrder
    targetId?: SortOrder
    reason?: SortOrder
    createdAt?: SortOrder
    _count?: AdminAuditLogCountOrderByAggregateInput
    _max?: AdminAuditLogMaxOrderByAggregateInput
    _min?: AdminAuditLogMinOrderByAggregateInput
  }

  export type AdminAuditLogScalarWhereWithAggregatesInput = {
    AND?: AdminAuditLogScalarWhereWithAggregatesInput | AdminAuditLogScalarWhereWithAggregatesInput[]
    OR?: AdminAuditLogScalarWhereWithAggregatesInput[]
    NOT?: AdminAuditLogScalarWhereWithAggregatesInput | AdminAuditLogScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"AdminAuditLog"> | string
    actorId?: UuidWithAggregatesFilter<"AdminAuditLog"> | string
    actorRole?: StringWithAggregatesFilter<"AdminAuditLog"> | string
    action?: StringWithAggregatesFilter<"AdminAuditLog"> | string
    targetId?: UuidWithAggregatesFilter<"AdminAuditLog"> | string
    reason?: StringWithAggregatesFilter<"AdminAuditLog"> | string
    createdAt?: DateTimeWithAggregatesFilter<"AdminAuditLog"> | Date | string
  }

  export type TrustOperationWhereInput = {
    AND?: TrustOperationWhereInput | TrustOperationWhereInput[]
    OR?: TrustOperationWhereInput[]
    NOT?: TrustOperationWhereInput | TrustOperationWhereInput[]
    id?: UuidFilter<"TrustOperation"> | string
    userId?: UuidFilter<"TrustOperation"> | string
    idempotencyKey?: UuidFilter<"TrustOperation"> | string
    resourceId?: UuidFilter<"TrustOperation"> | string
    action?: StringFilter<"TrustOperation"> | string
    createdAt?: DateTimeFilter<"TrustOperation"> | Date | string
  }

  export type TrustOperationOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    resourceId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type TrustOperationWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    userId_idempotencyKey?: TrustOperationUserIdIdempotencyKeyCompoundUniqueInput
    AND?: TrustOperationWhereInput | TrustOperationWhereInput[]
    OR?: TrustOperationWhereInput[]
    NOT?: TrustOperationWhereInput | TrustOperationWhereInput[]
    userId?: UuidFilter<"TrustOperation"> | string
    idempotencyKey?: UuidFilter<"TrustOperation"> | string
    resourceId?: UuidFilter<"TrustOperation"> | string
    action?: StringFilter<"TrustOperation"> | string
    createdAt?: DateTimeFilter<"TrustOperation"> | Date | string
  }, "id" | "userId_idempotencyKey">

  export type TrustOperationOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    resourceId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
    _count?: TrustOperationCountOrderByAggregateInput
    _max?: TrustOperationMaxOrderByAggregateInput
    _min?: TrustOperationMinOrderByAggregateInput
  }

  export type TrustOperationScalarWhereWithAggregatesInput = {
    AND?: TrustOperationScalarWhereWithAggregatesInput | TrustOperationScalarWhereWithAggregatesInput[]
    OR?: TrustOperationScalarWhereWithAggregatesInput[]
    NOT?: TrustOperationScalarWhereWithAggregatesInput | TrustOperationScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"TrustOperation"> | string
    userId?: UuidWithAggregatesFilter<"TrustOperation"> | string
    idempotencyKey?: UuidWithAggregatesFilter<"TrustOperation"> | string
    resourceId?: UuidWithAggregatesFilter<"TrustOperation"> | string
    action?: StringWithAggregatesFilter<"TrustOperation"> | string
    createdAt?: DateTimeWithAggregatesFilter<"TrustOperation"> | Date | string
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

  export type SafetyReportCreateInput = {
    id?: string
    reporterId: string
    targetType: string
    targetId: string
    category: string
    details: string
    status?: string
    reviewerId?: string | null
    resolution?: string | null
    createdAt?: Date | string
    resolvedAt?: Date | string | null
    appeals?: SafetyAppealCreateNestedManyWithoutReportInput
  }

  export type SafetyReportUncheckedCreateInput = {
    id?: string
    reporterId: string
    targetType: string
    targetId: string
    category: string
    details: string
    status?: string
    reviewerId?: string | null
    resolution?: string | null
    createdAt?: Date | string
    resolvedAt?: Date | string | null
    appeals?: SafetyAppealUncheckedCreateNestedManyWithoutReportInput
  }

  export type SafetyReportUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    reporterId?: StringFieldUpdateOperationsInput | string
    targetType?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    category?: StringFieldUpdateOperationsInput | string
    details?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    reviewerId?: NullableStringFieldUpdateOperationsInput | string | null
    resolution?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    resolvedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    appeals?: SafetyAppealUpdateManyWithoutReportNestedInput
  }

  export type SafetyReportUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    reporterId?: StringFieldUpdateOperationsInput | string
    targetType?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    category?: StringFieldUpdateOperationsInput | string
    details?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    reviewerId?: NullableStringFieldUpdateOperationsInput | string | null
    resolution?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    resolvedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    appeals?: SafetyAppealUncheckedUpdateManyWithoutReportNestedInput
  }

  export type SafetyReportCreateManyInput = {
    id?: string
    reporterId: string
    targetType: string
    targetId: string
    category: string
    details: string
    status?: string
    reviewerId?: string | null
    resolution?: string | null
    createdAt?: Date | string
    resolvedAt?: Date | string | null
  }

  export type SafetyReportUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    reporterId?: StringFieldUpdateOperationsInput | string
    targetType?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    category?: StringFieldUpdateOperationsInput | string
    details?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    reviewerId?: NullableStringFieldUpdateOperationsInput | string | null
    resolution?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    resolvedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type SafetyReportUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    reporterId?: StringFieldUpdateOperationsInput | string
    targetType?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    category?: StringFieldUpdateOperationsInput | string
    details?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    reviewerId?: NullableStringFieldUpdateOperationsInput | string | null
    resolution?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    resolvedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type SafetyAppealCreateInput = {
    id?: string
    userId: string
    statement: string
    status?: string
    createdAt?: Date | string
    report: SafetyReportCreateNestedOneWithoutAppealsInput
  }

  export type SafetyAppealUncheckedCreateInput = {
    id?: string
    reportId: string
    userId: string
    statement: string
    status?: string
    createdAt?: Date | string
  }

  export type SafetyAppealUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    statement?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    report?: SafetyReportUpdateOneRequiredWithoutAppealsNestedInput
  }

  export type SafetyAppealUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    reportId?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    statement?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SafetyAppealCreateManyInput = {
    id?: string
    reportId: string
    userId: string
    statement: string
    status?: string
    createdAt?: Date | string
  }

  export type SafetyAppealUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    statement?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SafetyAppealUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    reportId?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    statement?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PrivacySettingsCreateInput = {
    userId: string
    ageYears: number
    isTeen?: boolean
    privateAccount?: boolean
    allowStrangerDms?: boolean
    watchInvitePolicy?: string
    personalizedAds?: boolean
    sensitiveContentFilter?: string
    updatedAt?: Date | string
  }

  export type PrivacySettingsUncheckedCreateInput = {
    userId: string
    ageYears: number
    isTeen?: boolean
    privateAccount?: boolean
    allowStrangerDms?: boolean
    watchInvitePolicy?: string
    personalizedAds?: boolean
    sensitiveContentFilter?: string
    updatedAt?: Date | string
  }

  export type PrivacySettingsUpdateInput = {
    userId?: StringFieldUpdateOperationsInput | string
    ageYears?: IntFieldUpdateOperationsInput | number
    isTeen?: BoolFieldUpdateOperationsInput | boolean
    privateAccount?: BoolFieldUpdateOperationsInput | boolean
    allowStrangerDms?: BoolFieldUpdateOperationsInput | boolean
    watchInvitePolicy?: StringFieldUpdateOperationsInput | string
    personalizedAds?: BoolFieldUpdateOperationsInput | boolean
    sensitiveContentFilter?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PrivacySettingsUncheckedUpdateInput = {
    userId?: StringFieldUpdateOperationsInput | string
    ageYears?: IntFieldUpdateOperationsInput | number
    isTeen?: BoolFieldUpdateOperationsInput | boolean
    privateAccount?: BoolFieldUpdateOperationsInput | boolean
    allowStrangerDms?: BoolFieldUpdateOperationsInput | boolean
    watchInvitePolicy?: StringFieldUpdateOperationsInput | string
    personalizedAds?: BoolFieldUpdateOperationsInput | boolean
    sensitiveContentFilter?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PrivacySettingsCreateManyInput = {
    userId: string
    ageYears: number
    isTeen?: boolean
    privateAccount?: boolean
    allowStrangerDms?: boolean
    watchInvitePolicy?: string
    personalizedAds?: boolean
    sensitiveContentFilter?: string
    updatedAt?: Date | string
  }

  export type PrivacySettingsUpdateManyMutationInput = {
    userId?: StringFieldUpdateOperationsInput | string
    ageYears?: IntFieldUpdateOperationsInput | number
    isTeen?: BoolFieldUpdateOperationsInput | boolean
    privateAccount?: BoolFieldUpdateOperationsInput | boolean
    allowStrangerDms?: BoolFieldUpdateOperationsInput | boolean
    watchInvitePolicy?: StringFieldUpdateOperationsInput | string
    personalizedAds?: BoolFieldUpdateOperationsInput | boolean
    sensitiveContentFilter?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PrivacySettingsUncheckedUpdateManyInput = {
    userId?: StringFieldUpdateOperationsInput | string
    ageYears?: IntFieldUpdateOperationsInput | number
    isTeen?: BoolFieldUpdateOperationsInput | boolean
    privateAccount?: BoolFieldUpdateOperationsInput | boolean
    allowStrangerDms?: BoolFieldUpdateOperationsInput | boolean
    watchInvitePolicy?: StringFieldUpdateOperationsInput | string
    personalizedAds?: BoolFieldUpdateOperationsInput | boolean
    sensitiveContentFilter?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type DataRightSagaCreateInput = {
    id?: string
    userId: string
    kind: string
    status: string
    bundleUrl?: string | null
    scheduledAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
  }

  export type DataRightSagaUncheckedCreateInput = {
    id?: string
    userId: string
    kind: string
    status: string
    bundleUrl?: string | null
    scheduledAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
  }

  export type DataRightSagaUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    bundleUrl?: NullableStringFieldUpdateOperationsInput | string | null
    scheduledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type DataRightSagaUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    bundleUrl?: NullableStringFieldUpdateOperationsInput | string | null
    scheduledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type DataRightSagaCreateManyInput = {
    id?: string
    userId: string
    kind: string
    status: string
    bundleUrl?: string | null
    scheduledAt?: Date | string | null
    completedAt?: Date | string | null
    createdAt?: Date | string
  }

  export type DataRightSagaUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    bundleUrl?: NullableStringFieldUpdateOperationsInput | string | null
    scheduledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type DataRightSagaUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    bundleUrl?: NullableStringFieldUpdateOperationsInput | string | null
    scheduledAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    completedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AdminAuditLogCreateInput = {
    id?: string
    actorId: string
    actorRole: string
    action: string
    targetId: string
    reason: string
    createdAt?: Date | string
  }

  export type AdminAuditLogUncheckedCreateInput = {
    id?: string
    actorId: string
    actorRole: string
    action: string
    targetId: string
    reason: string
    createdAt?: Date | string
  }

  export type AdminAuditLogUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    actorId?: StringFieldUpdateOperationsInput | string
    actorRole?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    reason?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AdminAuditLogUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    actorId?: StringFieldUpdateOperationsInput | string
    actorRole?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    reason?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AdminAuditLogCreateManyInput = {
    id?: string
    actorId: string
    actorRole: string
    action: string
    targetId: string
    reason: string
    createdAt?: Date | string
  }

  export type AdminAuditLogUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    actorId?: StringFieldUpdateOperationsInput | string
    actorRole?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    reason?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AdminAuditLogUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    actorId?: StringFieldUpdateOperationsInput | string
    actorRole?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    reason?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type TrustOperationCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    resourceId: string
    action: string
    createdAt?: Date | string
  }

  export type TrustOperationUncheckedCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    resourceId: string
    action: string
    createdAt?: Date | string
  }

  export type TrustOperationUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    resourceId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type TrustOperationUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    resourceId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type TrustOperationCreateManyInput = {
    id?: string
    userId: string
    idempotencyKey: string
    resourceId: string
    action: string
    createdAt?: Date | string
  }

  export type TrustOperationUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    resourceId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type TrustOperationUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    resourceId?: StringFieldUpdateOperationsInput | string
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

  export type SafetyAppealListRelationFilter = {
    every?: SafetyAppealWhereInput
    some?: SafetyAppealWhereInput
    none?: SafetyAppealWhereInput
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type SafetyAppealOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type SafetyReportCountOrderByAggregateInput = {
    id?: SortOrder
    reporterId?: SortOrder
    targetType?: SortOrder
    targetId?: SortOrder
    category?: SortOrder
    details?: SortOrder
    status?: SortOrder
    reviewerId?: SortOrder
    resolution?: SortOrder
    createdAt?: SortOrder
    resolvedAt?: SortOrder
  }

  export type SafetyReportMaxOrderByAggregateInput = {
    id?: SortOrder
    reporterId?: SortOrder
    targetType?: SortOrder
    targetId?: SortOrder
    category?: SortOrder
    details?: SortOrder
    status?: SortOrder
    reviewerId?: SortOrder
    resolution?: SortOrder
    createdAt?: SortOrder
    resolvedAt?: SortOrder
  }

  export type SafetyReportMinOrderByAggregateInput = {
    id?: SortOrder
    reporterId?: SortOrder
    targetType?: SortOrder
    targetId?: SortOrder
    category?: SortOrder
    details?: SortOrder
    status?: SortOrder
    reviewerId?: SortOrder
    resolution?: SortOrder
    createdAt?: SortOrder
    resolvedAt?: SortOrder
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

  export type SafetyReportScalarRelationFilter = {
    is?: SafetyReportWhereInput
    isNot?: SafetyReportWhereInput
  }

  export type SafetyAppealCountOrderByAggregateInput = {
    id?: SortOrder
    reportId?: SortOrder
    userId?: SortOrder
    statement?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
  }

  export type SafetyAppealMaxOrderByAggregateInput = {
    id?: SortOrder
    reportId?: SortOrder
    userId?: SortOrder
    statement?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
  }

  export type SafetyAppealMinOrderByAggregateInput = {
    id?: SortOrder
    reportId?: SortOrder
    userId?: SortOrder
    statement?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
  }

  export type IntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type BoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type PrivacySettingsCountOrderByAggregateInput = {
    userId?: SortOrder
    ageYears?: SortOrder
    isTeen?: SortOrder
    privateAccount?: SortOrder
    allowStrangerDms?: SortOrder
    watchInvitePolicy?: SortOrder
    personalizedAds?: SortOrder
    sensitiveContentFilter?: SortOrder
    updatedAt?: SortOrder
  }

  export type PrivacySettingsAvgOrderByAggregateInput = {
    ageYears?: SortOrder
  }

  export type PrivacySettingsMaxOrderByAggregateInput = {
    userId?: SortOrder
    ageYears?: SortOrder
    isTeen?: SortOrder
    privateAccount?: SortOrder
    allowStrangerDms?: SortOrder
    watchInvitePolicy?: SortOrder
    personalizedAds?: SortOrder
    sensitiveContentFilter?: SortOrder
    updatedAt?: SortOrder
  }

  export type PrivacySettingsMinOrderByAggregateInput = {
    userId?: SortOrder
    ageYears?: SortOrder
    isTeen?: SortOrder
    privateAccount?: SortOrder
    allowStrangerDms?: SortOrder
    watchInvitePolicy?: SortOrder
    personalizedAds?: SortOrder
    sensitiveContentFilter?: SortOrder
    updatedAt?: SortOrder
  }

  export type PrivacySettingsSumOrderByAggregateInput = {
    ageYears?: SortOrder
  }

  export type IntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type BoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type DataRightSagaCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    kind?: SortOrder
    status?: SortOrder
    bundleUrl?: SortOrder
    scheduledAt?: SortOrder
    completedAt?: SortOrder
    createdAt?: SortOrder
  }

  export type DataRightSagaMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    kind?: SortOrder
    status?: SortOrder
    bundleUrl?: SortOrder
    scheduledAt?: SortOrder
    completedAt?: SortOrder
    createdAt?: SortOrder
  }

  export type DataRightSagaMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    kind?: SortOrder
    status?: SortOrder
    bundleUrl?: SortOrder
    scheduledAt?: SortOrder
    completedAt?: SortOrder
    createdAt?: SortOrder
  }

  export type AdminAuditLogCountOrderByAggregateInput = {
    id?: SortOrder
    actorId?: SortOrder
    actorRole?: SortOrder
    action?: SortOrder
    targetId?: SortOrder
    reason?: SortOrder
    createdAt?: SortOrder
  }

  export type AdminAuditLogMaxOrderByAggregateInput = {
    id?: SortOrder
    actorId?: SortOrder
    actorRole?: SortOrder
    action?: SortOrder
    targetId?: SortOrder
    reason?: SortOrder
    createdAt?: SortOrder
  }

  export type AdminAuditLogMinOrderByAggregateInput = {
    id?: SortOrder
    actorId?: SortOrder
    actorRole?: SortOrder
    action?: SortOrder
    targetId?: SortOrder
    reason?: SortOrder
    createdAt?: SortOrder
  }

  export type TrustOperationUserIdIdempotencyKeyCompoundUniqueInput = {
    userId: string
    idempotencyKey: string
  }

  export type TrustOperationCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    resourceId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type TrustOperationMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    resourceId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type TrustOperationMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    resourceId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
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

  export type SafetyAppealCreateNestedManyWithoutReportInput = {
    create?: XOR<SafetyAppealCreateWithoutReportInput, SafetyAppealUncheckedCreateWithoutReportInput> | SafetyAppealCreateWithoutReportInput[] | SafetyAppealUncheckedCreateWithoutReportInput[]
    connectOrCreate?: SafetyAppealCreateOrConnectWithoutReportInput | SafetyAppealCreateOrConnectWithoutReportInput[]
    createMany?: SafetyAppealCreateManyReportInputEnvelope
    connect?: SafetyAppealWhereUniqueInput | SafetyAppealWhereUniqueInput[]
  }

  export type SafetyAppealUncheckedCreateNestedManyWithoutReportInput = {
    create?: XOR<SafetyAppealCreateWithoutReportInput, SafetyAppealUncheckedCreateWithoutReportInput> | SafetyAppealCreateWithoutReportInput[] | SafetyAppealUncheckedCreateWithoutReportInput[]
    connectOrCreate?: SafetyAppealCreateOrConnectWithoutReportInput | SafetyAppealCreateOrConnectWithoutReportInput[]
    createMany?: SafetyAppealCreateManyReportInputEnvelope
    connect?: SafetyAppealWhereUniqueInput | SafetyAppealWhereUniqueInput[]
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type SafetyAppealUpdateManyWithoutReportNestedInput = {
    create?: XOR<SafetyAppealCreateWithoutReportInput, SafetyAppealUncheckedCreateWithoutReportInput> | SafetyAppealCreateWithoutReportInput[] | SafetyAppealUncheckedCreateWithoutReportInput[]
    connectOrCreate?: SafetyAppealCreateOrConnectWithoutReportInput | SafetyAppealCreateOrConnectWithoutReportInput[]
    upsert?: SafetyAppealUpsertWithWhereUniqueWithoutReportInput | SafetyAppealUpsertWithWhereUniqueWithoutReportInput[]
    createMany?: SafetyAppealCreateManyReportInputEnvelope
    set?: SafetyAppealWhereUniqueInput | SafetyAppealWhereUniqueInput[]
    disconnect?: SafetyAppealWhereUniqueInput | SafetyAppealWhereUniqueInput[]
    delete?: SafetyAppealWhereUniqueInput | SafetyAppealWhereUniqueInput[]
    connect?: SafetyAppealWhereUniqueInput | SafetyAppealWhereUniqueInput[]
    update?: SafetyAppealUpdateWithWhereUniqueWithoutReportInput | SafetyAppealUpdateWithWhereUniqueWithoutReportInput[]
    updateMany?: SafetyAppealUpdateManyWithWhereWithoutReportInput | SafetyAppealUpdateManyWithWhereWithoutReportInput[]
    deleteMany?: SafetyAppealScalarWhereInput | SafetyAppealScalarWhereInput[]
  }

  export type SafetyAppealUncheckedUpdateManyWithoutReportNestedInput = {
    create?: XOR<SafetyAppealCreateWithoutReportInput, SafetyAppealUncheckedCreateWithoutReportInput> | SafetyAppealCreateWithoutReportInput[] | SafetyAppealUncheckedCreateWithoutReportInput[]
    connectOrCreate?: SafetyAppealCreateOrConnectWithoutReportInput | SafetyAppealCreateOrConnectWithoutReportInput[]
    upsert?: SafetyAppealUpsertWithWhereUniqueWithoutReportInput | SafetyAppealUpsertWithWhereUniqueWithoutReportInput[]
    createMany?: SafetyAppealCreateManyReportInputEnvelope
    set?: SafetyAppealWhereUniqueInput | SafetyAppealWhereUniqueInput[]
    disconnect?: SafetyAppealWhereUniqueInput | SafetyAppealWhereUniqueInput[]
    delete?: SafetyAppealWhereUniqueInput | SafetyAppealWhereUniqueInput[]
    connect?: SafetyAppealWhereUniqueInput | SafetyAppealWhereUniqueInput[]
    update?: SafetyAppealUpdateWithWhereUniqueWithoutReportInput | SafetyAppealUpdateWithWhereUniqueWithoutReportInput[]
    updateMany?: SafetyAppealUpdateManyWithWhereWithoutReportInput | SafetyAppealUpdateManyWithWhereWithoutReportInput[]
    deleteMany?: SafetyAppealScalarWhereInput | SafetyAppealScalarWhereInput[]
  }

  export type SafetyReportCreateNestedOneWithoutAppealsInput = {
    create?: XOR<SafetyReportCreateWithoutAppealsInput, SafetyReportUncheckedCreateWithoutAppealsInput>
    connectOrCreate?: SafetyReportCreateOrConnectWithoutAppealsInput
    connect?: SafetyReportWhereUniqueInput
  }

  export type SafetyReportUpdateOneRequiredWithoutAppealsNestedInput = {
    create?: XOR<SafetyReportCreateWithoutAppealsInput, SafetyReportUncheckedCreateWithoutAppealsInput>
    connectOrCreate?: SafetyReportCreateOrConnectWithoutAppealsInput
    upsert?: SafetyReportUpsertWithoutAppealsInput
    connect?: SafetyReportWhereUniqueInput
    update?: XOR<XOR<SafetyReportUpdateToOneWithWhereWithoutAppealsInput, SafetyReportUpdateWithoutAppealsInput>, SafetyReportUncheckedUpdateWithoutAppealsInput>
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type BoolFieldUpdateOperationsInput = {
    set?: boolean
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

  export type NestedBoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type NestedIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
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

  export type NestedBoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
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

  export type SafetyAppealCreateWithoutReportInput = {
    id?: string
    userId: string
    statement: string
    status?: string
    createdAt?: Date | string
  }

  export type SafetyAppealUncheckedCreateWithoutReportInput = {
    id?: string
    userId: string
    statement: string
    status?: string
    createdAt?: Date | string
  }

  export type SafetyAppealCreateOrConnectWithoutReportInput = {
    where: SafetyAppealWhereUniqueInput
    create: XOR<SafetyAppealCreateWithoutReportInput, SafetyAppealUncheckedCreateWithoutReportInput>
  }

  export type SafetyAppealCreateManyReportInputEnvelope = {
    data: SafetyAppealCreateManyReportInput | SafetyAppealCreateManyReportInput[]
    skipDuplicates?: boolean
  }

  export type SafetyAppealUpsertWithWhereUniqueWithoutReportInput = {
    where: SafetyAppealWhereUniqueInput
    update: XOR<SafetyAppealUpdateWithoutReportInput, SafetyAppealUncheckedUpdateWithoutReportInput>
    create: XOR<SafetyAppealCreateWithoutReportInput, SafetyAppealUncheckedCreateWithoutReportInput>
  }

  export type SafetyAppealUpdateWithWhereUniqueWithoutReportInput = {
    where: SafetyAppealWhereUniqueInput
    data: XOR<SafetyAppealUpdateWithoutReportInput, SafetyAppealUncheckedUpdateWithoutReportInput>
  }

  export type SafetyAppealUpdateManyWithWhereWithoutReportInput = {
    where: SafetyAppealScalarWhereInput
    data: XOR<SafetyAppealUpdateManyMutationInput, SafetyAppealUncheckedUpdateManyWithoutReportInput>
  }

  export type SafetyAppealScalarWhereInput = {
    AND?: SafetyAppealScalarWhereInput | SafetyAppealScalarWhereInput[]
    OR?: SafetyAppealScalarWhereInput[]
    NOT?: SafetyAppealScalarWhereInput | SafetyAppealScalarWhereInput[]
    id?: UuidFilter<"SafetyAppeal"> | string
    reportId?: UuidFilter<"SafetyAppeal"> | string
    userId?: UuidFilter<"SafetyAppeal"> | string
    statement?: StringFilter<"SafetyAppeal"> | string
    status?: StringFilter<"SafetyAppeal"> | string
    createdAt?: DateTimeFilter<"SafetyAppeal"> | Date | string
  }

  export type SafetyReportCreateWithoutAppealsInput = {
    id?: string
    reporterId: string
    targetType: string
    targetId: string
    category: string
    details: string
    status?: string
    reviewerId?: string | null
    resolution?: string | null
    createdAt?: Date | string
    resolvedAt?: Date | string | null
  }

  export type SafetyReportUncheckedCreateWithoutAppealsInput = {
    id?: string
    reporterId: string
    targetType: string
    targetId: string
    category: string
    details: string
    status?: string
    reviewerId?: string | null
    resolution?: string | null
    createdAt?: Date | string
    resolvedAt?: Date | string | null
  }

  export type SafetyReportCreateOrConnectWithoutAppealsInput = {
    where: SafetyReportWhereUniqueInput
    create: XOR<SafetyReportCreateWithoutAppealsInput, SafetyReportUncheckedCreateWithoutAppealsInput>
  }

  export type SafetyReportUpsertWithoutAppealsInput = {
    update: XOR<SafetyReportUpdateWithoutAppealsInput, SafetyReportUncheckedUpdateWithoutAppealsInput>
    create: XOR<SafetyReportCreateWithoutAppealsInput, SafetyReportUncheckedCreateWithoutAppealsInput>
    where?: SafetyReportWhereInput
  }

  export type SafetyReportUpdateToOneWithWhereWithoutAppealsInput = {
    where?: SafetyReportWhereInput
    data: XOR<SafetyReportUpdateWithoutAppealsInput, SafetyReportUncheckedUpdateWithoutAppealsInput>
  }

  export type SafetyReportUpdateWithoutAppealsInput = {
    id?: StringFieldUpdateOperationsInput | string
    reporterId?: StringFieldUpdateOperationsInput | string
    targetType?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    category?: StringFieldUpdateOperationsInput | string
    details?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    reviewerId?: NullableStringFieldUpdateOperationsInput | string | null
    resolution?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    resolvedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type SafetyReportUncheckedUpdateWithoutAppealsInput = {
    id?: StringFieldUpdateOperationsInput | string
    reporterId?: StringFieldUpdateOperationsInput | string
    targetType?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    category?: StringFieldUpdateOperationsInput | string
    details?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    reviewerId?: NullableStringFieldUpdateOperationsInput | string | null
    resolution?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    resolvedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type SafetyAppealCreateManyReportInput = {
    id?: string
    userId: string
    statement: string
    status?: string
    createdAt?: Date | string
  }

  export type SafetyAppealUpdateWithoutReportInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    statement?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SafetyAppealUncheckedUpdateWithoutReportInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    statement?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SafetyAppealUncheckedUpdateManyWithoutReportInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    statement?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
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