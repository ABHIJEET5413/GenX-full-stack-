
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
 * Model RecommendationCandidate
 * 
 */
export type RecommendationCandidate = $Result.DefaultSelection<Prisma.$RecommendationCandidatePayload>
/**
 * Model CreatorBioProfile
 * 
 */
export type CreatorBioProfile = $Result.DefaultSelection<Prisma.$CreatorBioProfilePayload>
/**
 * Model CreatorSubscription
 * 
 */
export type CreatorSubscription = $Result.DefaultSelection<Prisma.$CreatorSubscriptionPayload>
/**
 * Model CreatorTip
 * 
 */
export type CreatorTip = $Result.DefaultSelection<Prisma.$CreatorTipPayload>
/**
 * Model CreatorOperation
 * 
 */
export type CreatorOperation = $Result.DefaultSelection<Prisma.$CreatorOperationPayload>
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
 * // Fetch zero or more RecommendationCandidates
 * const recommendationCandidates = await prisma.recommendationCandidate.findMany()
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
   * // Fetch zero or more RecommendationCandidates
   * const recommendationCandidates = await prisma.recommendationCandidate.findMany()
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
   * `prisma.recommendationCandidate`: Exposes CRUD operations for the **RecommendationCandidate** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more RecommendationCandidates
    * const recommendationCandidates = await prisma.recommendationCandidate.findMany()
    * ```
    */
  get recommendationCandidate(): Prisma.RecommendationCandidateDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.creatorBioProfile`: Exposes CRUD operations for the **CreatorBioProfile** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more CreatorBioProfiles
    * const creatorBioProfiles = await prisma.creatorBioProfile.findMany()
    * ```
    */
  get creatorBioProfile(): Prisma.CreatorBioProfileDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.creatorSubscription`: Exposes CRUD operations for the **CreatorSubscription** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more CreatorSubscriptions
    * const creatorSubscriptions = await prisma.creatorSubscription.findMany()
    * ```
    */
  get creatorSubscription(): Prisma.CreatorSubscriptionDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.creatorTip`: Exposes CRUD operations for the **CreatorTip** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more CreatorTips
    * const creatorTips = await prisma.creatorTip.findMany()
    * ```
    */
  get creatorTip(): Prisma.CreatorTipDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.creatorOperation`: Exposes CRUD operations for the **CreatorOperation** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more CreatorOperations
    * const creatorOperations = await prisma.creatorOperation.findMany()
    * ```
    */
  get creatorOperation(): Prisma.CreatorOperationDelegate<ExtArgs, ClientOptions>;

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
    RecommendationCandidate: 'RecommendationCandidate',
    CreatorBioProfile: 'CreatorBioProfile',
    CreatorSubscription: 'CreatorSubscription',
    CreatorTip: 'CreatorTip',
    CreatorOperation: 'CreatorOperation',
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
      modelProps: "recommendationCandidate" | "creatorBioProfile" | "creatorSubscription" | "creatorTip" | "creatorOperation" | "outboxEvent"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      RecommendationCandidate: {
        payload: Prisma.$RecommendationCandidatePayload<ExtArgs>
        fields: Prisma.RecommendationCandidateFieldRefs
        operations: {
          findUnique: {
            args: Prisma.RecommendationCandidateFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationCandidatePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.RecommendationCandidateFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationCandidatePayload>
          }
          findFirst: {
            args: Prisma.RecommendationCandidateFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationCandidatePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.RecommendationCandidateFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationCandidatePayload>
          }
          findMany: {
            args: Prisma.RecommendationCandidateFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationCandidatePayload>[]
          }
          create: {
            args: Prisma.RecommendationCandidateCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationCandidatePayload>
          }
          createMany: {
            args: Prisma.RecommendationCandidateCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.RecommendationCandidateCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationCandidatePayload>[]
          }
          delete: {
            args: Prisma.RecommendationCandidateDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationCandidatePayload>
          }
          update: {
            args: Prisma.RecommendationCandidateUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationCandidatePayload>
          }
          deleteMany: {
            args: Prisma.RecommendationCandidateDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.RecommendationCandidateUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.RecommendationCandidateUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationCandidatePayload>[]
          }
          upsert: {
            args: Prisma.RecommendationCandidateUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationCandidatePayload>
          }
          aggregate: {
            args: Prisma.RecommendationCandidateAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateRecommendationCandidate>
          }
          groupBy: {
            args: Prisma.RecommendationCandidateGroupByArgs<ExtArgs>
            result: $Utils.Optional<RecommendationCandidateGroupByOutputType>[]
          }
          count: {
            args: Prisma.RecommendationCandidateCountArgs<ExtArgs>
            result: $Utils.Optional<RecommendationCandidateCountAggregateOutputType> | number
          }
        }
      }
      CreatorBioProfile: {
        payload: Prisma.$CreatorBioProfilePayload<ExtArgs>
        fields: Prisma.CreatorBioProfileFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CreatorBioProfileFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorBioProfilePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CreatorBioProfileFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorBioProfilePayload>
          }
          findFirst: {
            args: Prisma.CreatorBioProfileFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorBioProfilePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CreatorBioProfileFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorBioProfilePayload>
          }
          findMany: {
            args: Prisma.CreatorBioProfileFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorBioProfilePayload>[]
          }
          create: {
            args: Prisma.CreatorBioProfileCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorBioProfilePayload>
          }
          createMany: {
            args: Prisma.CreatorBioProfileCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.CreatorBioProfileCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorBioProfilePayload>[]
          }
          delete: {
            args: Prisma.CreatorBioProfileDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorBioProfilePayload>
          }
          update: {
            args: Prisma.CreatorBioProfileUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorBioProfilePayload>
          }
          deleteMany: {
            args: Prisma.CreatorBioProfileDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CreatorBioProfileUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.CreatorBioProfileUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorBioProfilePayload>[]
          }
          upsert: {
            args: Prisma.CreatorBioProfileUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorBioProfilePayload>
          }
          aggregate: {
            args: Prisma.CreatorBioProfileAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCreatorBioProfile>
          }
          groupBy: {
            args: Prisma.CreatorBioProfileGroupByArgs<ExtArgs>
            result: $Utils.Optional<CreatorBioProfileGroupByOutputType>[]
          }
          count: {
            args: Prisma.CreatorBioProfileCountArgs<ExtArgs>
            result: $Utils.Optional<CreatorBioProfileCountAggregateOutputType> | number
          }
        }
      }
      CreatorSubscription: {
        payload: Prisma.$CreatorSubscriptionPayload<ExtArgs>
        fields: Prisma.CreatorSubscriptionFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CreatorSubscriptionFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorSubscriptionPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CreatorSubscriptionFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorSubscriptionPayload>
          }
          findFirst: {
            args: Prisma.CreatorSubscriptionFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorSubscriptionPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CreatorSubscriptionFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorSubscriptionPayload>
          }
          findMany: {
            args: Prisma.CreatorSubscriptionFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorSubscriptionPayload>[]
          }
          create: {
            args: Prisma.CreatorSubscriptionCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorSubscriptionPayload>
          }
          createMany: {
            args: Prisma.CreatorSubscriptionCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.CreatorSubscriptionCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorSubscriptionPayload>[]
          }
          delete: {
            args: Prisma.CreatorSubscriptionDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorSubscriptionPayload>
          }
          update: {
            args: Prisma.CreatorSubscriptionUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorSubscriptionPayload>
          }
          deleteMany: {
            args: Prisma.CreatorSubscriptionDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CreatorSubscriptionUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.CreatorSubscriptionUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorSubscriptionPayload>[]
          }
          upsert: {
            args: Prisma.CreatorSubscriptionUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorSubscriptionPayload>
          }
          aggregate: {
            args: Prisma.CreatorSubscriptionAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCreatorSubscription>
          }
          groupBy: {
            args: Prisma.CreatorSubscriptionGroupByArgs<ExtArgs>
            result: $Utils.Optional<CreatorSubscriptionGroupByOutputType>[]
          }
          count: {
            args: Prisma.CreatorSubscriptionCountArgs<ExtArgs>
            result: $Utils.Optional<CreatorSubscriptionCountAggregateOutputType> | number
          }
        }
      }
      CreatorTip: {
        payload: Prisma.$CreatorTipPayload<ExtArgs>
        fields: Prisma.CreatorTipFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CreatorTipFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorTipPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CreatorTipFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorTipPayload>
          }
          findFirst: {
            args: Prisma.CreatorTipFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorTipPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CreatorTipFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorTipPayload>
          }
          findMany: {
            args: Prisma.CreatorTipFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorTipPayload>[]
          }
          create: {
            args: Prisma.CreatorTipCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorTipPayload>
          }
          createMany: {
            args: Prisma.CreatorTipCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.CreatorTipCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorTipPayload>[]
          }
          delete: {
            args: Prisma.CreatorTipDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorTipPayload>
          }
          update: {
            args: Prisma.CreatorTipUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorTipPayload>
          }
          deleteMany: {
            args: Prisma.CreatorTipDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CreatorTipUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.CreatorTipUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorTipPayload>[]
          }
          upsert: {
            args: Prisma.CreatorTipUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorTipPayload>
          }
          aggregate: {
            args: Prisma.CreatorTipAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCreatorTip>
          }
          groupBy: {
            args: Prisma.CreatorTipGroupByArgs<ExtArgs>
            result: $Utils.Optional<CreatorTipGroupByOutputType>[]
          }
          count: {
            args: Prisma.CreatorTipCountArgs<ExtArgs>
            result: $Utils.Optional<CreatorTipCountAggregateOutputType> | number
          }
        }
      }
      CreatorOperation: {
        payload: Prisma.$CreatorOperationPayload<ExtArgs>
        fields: Prisma.CreatorOperationFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CreatorOperationFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorOperationPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CreatorOperationFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorOperationPayload>
          }
          findFirst: {
            args: Prisma.CreatorOperationFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorOperationPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CreatorOperationFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorOperationPayload>
          }
          findMany: {
            args: Prisma.CreatorOperationFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorOperationPayload>[]
          }
          create: {
            args: Prisma.CreatorOperationCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorOperationPayload>
          }
          createMany: {
            args: Prisma.CreatorOperationCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.CreatorOperationCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorOperationPayload>[]
          }
          delete: {
            args: Prisma.CreatorOperationDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorOperationPayload>
          }
          update: {
            args: Prisma.CreatorOperationUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorOperationPayload>
          }
          deleteMany: {
            args: Prisma.CreatorOperationDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CreatorOperationUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.CreatorOperationUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorOperationPayload>[]
          }
          upsert: {
            args: Prisma.CreatorOperationUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorOperationPayload>
          }
          aggregate: {
            args: Prisma.CreatorOperationAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCreatorOperation>
          }
          groupBy: {
            args: Prisma.CreatorOperationGroupByArgs<ExtArgs>
            result: $Utils.Optional<CreatorOperationGroupByOutputType>[]
          }
          count: {
            args: Prisma.CreatorOperationCountArgs<ExtArgs>
            result: $Utils.Optional<CreatorOperationCountAggregateOutputType> | number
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
    recommendationCandidate?: RecommendationCandidateOmit
    creatorBioProfile?: CreatorBioProfileOmit
    creatorSubscription?: CreatorSubscriptionOmit
    creatorTip?: CreatorTipOmit
    creatorOperation?: CreatorOperationOmit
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
   * Models
   */

  /**
   * Model RecommendationCandidate
   */

  export type AggregateRecommendationCandidate = {
    _count: RecommendationCandidateCountAggregateOutputType | null
    _avg: RecommendationCandidateAvgAggregateOutputType | null
    _sum: RecommendationCandidateSumAggregateOutputType | null
    _min: RecommendationCandidateMinAggregateOutputType | null
    _max: RecommendationCandidateMaxAggregateOutputType | null
  }

  export type RecommendationCandidateAvgAggregateOutputType = {
    engagement: number | null
    freshnessMs: number | null
  }

  export type RecommendationCandidateSumAggregateOutputType = {
    engagement: number | null
    freshnessMs: number | null
  }

  export type RecommendationCandidateMinAggregateOutputType = {
    id: string | null
    authorId: string | null
    surface: string | null
    title: string | null
    engagement: number | null
    freshnessMs: number | null
    createdAt: Date | null
  }

  export type RecommendationCandidateMaxAggregateOutputType = {
    id: string | null
    authorId: string | null
    surface: string | null
    title: string | null
    engagement: number | null
    freshnessMs: number | null
    createdAt: Date | null
  }

  export type RecommendationCandidateCountAggregateOutputType = {
    id: number
    authorId: number
    surface: number
    title: number
    tags: number
    engagement: number
    freshnessMs: number
    createdAt: number
    _all: number
  }


  export type RecommendationCandidateAvgAggregateInputType = {
    engagement?: true
    freshnessMs?: true
  }

  export type RecommendationCandidateSumAggregateInputType = {
    engagement?: true
    freshnessMs?: true
  }

  export type RecommendationCandidateMinAggregateInputType = {
    id?: true
    authorId?: true
    surface?: true
    title?: true
    engagement?: true
    freshnessMs?: true
    createdAt?: true
  }

  export type RecommendationCandidateMaxAggregateInputType = {
    id?: true
    authorId?: true
    surface?: true
    title?: true
    engagement?: true
    freshnessMs?: true
    createdAt?: true
  }

  export type RecommendationCandidateCountAggregateInputType = {
    id?: true
    authorId?: true
    surface?: true
    title?: true
    tags?: true
    engagement?: true
    freshnessMs?: true
    createdAt?: true
    _all?: true
  }

  export type RecommendationCandidateAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which RecommendationCandidate to aggregate.
     */
    where?: RecommendationCandidateWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RecommendationCandidates to fetch.
     */
    orderBy?: RecommendationCandidateOrderByWithRelationInput | RecommendationCandidateOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: RecommendationCandidateWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RecommendationCandidates from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RecommendationCandidates.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned RecommendationCandidates
    **/
    _count?: true | RecommendationCandidateCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: RecommendationCandidateAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: RecommendationCandidateSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: RecommendationCandidateMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: RecommendationCandidateMaxAggregateInputType
  }

  export type GetRecommendationCandidateAggregateType<T extends RecommendationCandidateAggregateArgs> = {
        [P in keyof T & keyof AggregateRecommendationCandidate]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateRecommendationCandidate[P]>
      : GetScalarType<T[P], AggregateRecommendationCandidate[P]>
  }




  export type RecommendationCandidateGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RecommendationCandidateWhereInput
    orderBy?: RecommendationCandidateOrderByWithAggregationInput | RecommendationCandidateOrderByWithAggregationInput[]
    by: RecommendationCandidateScalarFieldEnum[] | RecommendationCandidateScalarFieldEnum
    having?: RecommendationCandidateScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: RecommendationCandidateCountAggregateInputType | true
    _avg?: RecommendationCandidateAvgAggregateInputType
    _sum?: RecommendationCandidateSumAggregateInputType
    _min?: RecommendationCandidateMinAggregateInputType
    _max?: RecommendationCandidateMaxAggregateInputType
  }

  export type RecommendationCandidateGroupByOutputType = {
    id: string
    authorId: string
    surface: string
    title: string
    tags: string[]
    engagement: number
    freshnessMs: number
    createdAt: Date
    _count: RecommendationCandidateCountAggregateOutputType | null
    _avg: RecommendationCandidateAvgAggregateOutputType | null
    _sum: RecommendationCandidateSumAggregateOutputType | null
    _min: RecommendationCandidateMinAggregateOutputType | null
    _max: RecommendationCandidateMaxAggregateOutputType | null
  }

  type GetRecommendationCandidateGroupByPayload<T extends RecommendationCandidateGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<RecommendationCandidateGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof RecommendationCandidateGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], RecommendationCandidateGroupByOutputType[P]>
            : GetScalarType<T[P], RecommendationCandidateGroupByOutputType[P]>
        }
      >
    >


  export type RecommendationCandidateSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    authorId?: boolean
    surface?: boolean
    title?: boolean
    tags?: boolean
    engagement?: boolean
    freshnessMs?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["recommendationCandidate"]>

  export type RecommendationCandidateSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    authorId?: boolean
    surface?: boolean
    title?: boolean
    tags?: boolean
    engagement?: boolean
    freshnessMs?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["recommendationCandidate"]>

  export type RecommendationCandidateSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    authorId?: boolean
    surface?: boolean
    title?: boolean
    tags?: boolean
    engagement?: boolean
    freshnessMs?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["recommendationCandidate"]>

  export type RecommendationCandidateSelectScalar = {
    id?: boolean
    authorId?: boolean
    surface?: boolean
    title?: boolean
    tags?: boolean
    engagement?: boolean
    freshnessMs?: boolean
    createdAt?: boolean
  }

  export type RecommendationCandidateOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "authorId" | "surface" | "title" | "tags" | "engagement" | "freshnessMs" | "createdAt", ExtArgs["result"]["recommendationCandidate"]>

  export type $RecommendationCandidatePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "RecommendationCandidate"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      authorId: string
      surface: string
      title: string
      tags: string[]
      engagement: number
      freshnessMs: number
      createdAt: Date
    }, ExtArgs["result"]["recommendationCandidate"]>
    composites: {}
  }

  type RecommendationCandidateGetPayload<S extends boolean | null | undefined | RecommendationCandidateDefaultArgs> = $Result.GetResult<Prisma.$RecommendationCandidatePayload, S>

  type RecommendationCandidateCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<RecommendationCandidateFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: RecommendationCandidateCountAggregateInputType | true
    }

  export interface RecommendationCandidateDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['RecommendationCandidate'], meta: { name: 'RecommendationCandidate' } }
    /**
     * Find zero or one RecommendationCandidate that matches the filter.
     * @param {RecommendationCandidateFindUniqueArgs} args - Arguments to find a RecommendationCandidate
     * @example
     * // Get one RecommendationCandidate
     * const recommendationCandidate = await prisma.recommendationCandidate.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends RecommendationCandidateFindUniqueArgs>(args: SelectSubset<T, RecommendationCandidateFindUniqueArgs<ExtArgs>>): Prisma__RecommendationCandidateClient<$Result.GetResult<Prisma.$RecommendationCandidatePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one RecommendationCandidate that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {RecommendationCandidateFindUniqueOrThrowArgs} args - Arguments to find a RecommendationCandidate
     * @example
     * // Get one RecommendationCandidate
     * const recommendationCandidate = await prisma.recommendationCandidate.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends RecommendationCandidateFindUniqueOrThrowArgs>(args: SelectSubset<T, RecommendationCandidateFindUniqueOrThrowArgs<ExtArgs>>): Prisma__RecommendationCandidateClient<$Result.GetResult<Prisma.$RecommendationCandidatePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first RecommendationCandidate that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RecommendationCandidateFindFirstArgs} args - Arguments to find a RecommendationCandidate
     * @example
     * // Get one RecommendationCandidate
     * const recommendationCandidate = await prisma.recommendationCandidate.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends RecommendationCandidateFindFirstArgs>(args?: SelectSubset<T, RecommendationCandidateFindFirstArgs<ExtArgs>>): Prisma__RecommendationCandidateClient<$Result.GetResult<Prisma.$RecommendationCandidatePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first RecommendationCandidate that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RecommendationCandidateFindFirstOrThrowArgs} args - Arguments to find a RecommendationCandidate
     * @example
     * // Get one RecommendationCandidate
     * const recommendationCandidate = await prisma.recommendationCandidate.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends RecommendationCandidateFindFirstOrThrowArgs>(args?: SelectSubset<T, RecommendationCandidateFindFirstOrThrowArgs<ExtArgs>>): Prisma__RecommendationCandidateClient<$Result.GetResult<Prisma.$RecommendationCandidatePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more RecommendationCandidates that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RecommendationCandidateFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all RecommendationCandidates
     * const recommendationCandidates = await prisma.recommendationCandidate.findMany()
     * 
     * // Get first 10 RecommendationCandidates
     * const recommendationCandidates = await prisma.recommendationCandidate.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const recommendationCandidateWithIdOnly = await prisma.recommendationCandidate.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends RecommendationCandidateFindManyArgs>(args?: SelectSubset<T, RecommendationCandidateFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RecommendationCandidatePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a RecommendationCandidate.
     * @param {RecommendationCandidateCreateArgs} args - Arguments to create a RecommendationCandidate.
     * @example
     * // Create one RecommendationCandidate
     * const RecommendationCandidate = await prisma.recommendationCandidate.create({
     *   data: {
     *     // ... data to create a RecommendationCandidate
     *   }
     * })
     * 
     */
    create<T extends RecommendationCandidateCreateArgs>(args: SelectSubset<T, RecommendationCandidateCreateArgs<ExtArgs>>): Prisma__RecommendationCandidateClient<$Result.GetResult<Prisma.$RecommendationCandidatePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many RecommendationCandidates.
     * @param {RecommendationCandidateCreateManyArgs} args - Arguments to create many RecommendationCandidates.
     * @example
     * // Create many RecommendationCandidates
     * const recommendationCandidate = await prisma.recommendationCandidate.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends RecommendationCandidateCreateManyArgs>(args?: SelectSubset<T, RecommendationCandidateCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many RecommendationCandidates and returns the data saved in the database.
     * @param {RecommendationCandidateCreateManyAndReturnArgs} args - Arguments to create many RecommendationCandidates.
     * @example
     * // Create many RecommendationCandidates
     * const recommendationCandidate = await prisma.recommendationCandidate.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many RecommendationCandidates and only return the `id`
     * const recommendationCandidateWithIdOnly = await prisma.recommendationCandidate.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends RecommendationCandidateCreateManyAndReturnArgs>(args?: SelectSubset<T, RecommendationCandidateCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RecommendationCandidatePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a RecommendationCandidate.
     * @param {RecommendationCandidateDeleteArgs} args - Arguments to delete one RecommendationCandidate.
     * @example
     * // Delete one RecommendationCandidate
     * const RecommendationCandidate = await prisma.recommendationCandidate.delete({
     *   where: {
     *     // ... filter to delete one RecommendationCandidate
     *   }
     * })
     * 
     */
    delete<T extends RecommendationCandidateDeleteArgs>(args: SelectSubset<T, RecommendationCandidateDeleteArgs<ExtArgs>>): Prisma__RecommendationCandidateClient<$Result.GetResult<Prisma.$RecommendationCandidatePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one RecommendationCandidate.
     * @param {RecommendationCandidateUpdateArgs} args - Arguments to update one RecommendationCandidate.
     * @example
     * // Update one RecommendationCandidate
     * const recommendationCandidate = await prisma.recommendationCandidate.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends RecommendationCandidateUpdateArgs>(args: SelectSubset<T, RecommendationCandidateUpdateArgs<ExtArgs>>): Prisma__RecommendationCandidateClient<$Result.GetResult<Prisma.$RecommendationCandidatePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more RecommendationCandidates.
     * @param {RecommendationCandidateDeleteManyArgs} args - Arguments to filter RecommendationCandidates to delete.
     * @example
     * // Delete a few RecommendationCandidates
     * const { count } = await prisma.recommendationCandidate.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends RecommendationCandidateDeleteManyArgs>(args?: SelectSubset<T, RecommendationCandidateDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more RecommendationCandidates.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RecommendationCandidateUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many RecommendationCandidates
     * const recommendationCandidate = await prisma.recommendationCandidate.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends RecommendationCandidateUpdateManyArgs>(args: SelectSubset<T, RecommendationCandidateUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more RecommendationCandidates and returns the data updated in the database.
     * @param {RecommendationCandidateUpdateManyAndReturnArgs} args - Arguments to update many RecommendationCandidates.
     * @example
     * // Update many RecommendationCandidates
     * const recommendationCandidate = await prisma.recommendationCandidate.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more RecommendationCandidates and only return the `id`
     * const recommendationCandidateWithIdOnly = await prisma.recommendationCandidate.updateManyAndReturn({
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
    updateManyAndReturn<T extends RecommendationCandidateUpdateManyAndReturnArgs>(args: SelectSubset<T, RecommendationCandidateUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RecommendationCandidatePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one RecommendationCandidate.
     * @param {RecommendationCandidateUpsertArgs} args - Arguments to update or create a RecommendationCandidate.
     * @example
     * // Update or create a RecommendationCandidate
     * const recommendationCandidate = await prisma.recommendationCandidate.upsert({
     *   create: {
     *     // ... data to create a RecommendationCandidate
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the RecommendationCandidate we want to update
     *   }
     * })
     */
    upsert<T extends RecommendationCandidateUpsertArgs>(args: SelectSubset<T, RecommendationCandidateUpsertArgs<ExtArgs>>): Prisma__RecommendationCandidateClient<$Result.GetResult<Prisma.$RecommendationCandidatePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of RecommendationCandidates.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RecommendationCandidateCountArgs} args - Arguments to filter RecommendationCandidates to count.
     * @example
     * // Count the number of RecommendationCandidates
     * const count = await prisma.recommendationCandidate.count({
     *   where: {
     *     // ... the filter for the RecommendationCandidates we want to count
     *   }
     * })
    **/
    count<T extends RecommendationCandidateCountArgs>(
      args?: Subset<T, RecommendationCandidateCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], RecommendationCandidateCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a RecommendationCandidate.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RecommendationCandidateAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends RecommendationCandidateAggregateArgs>(args: Subset<T, RecommendationCandidateAggregateArgs>): Prisma.PrismaPromise<GetRecommendationCandidateAggregateType<T>>

    /**
     * Group by RecommendationCandidate.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RecommendationCandidateGroupByArgs} args - Group by arguments.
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
      T extends RecommendationCandidateGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: RecommendationCandidateGroupByArgs['orderBy'] }
        : { orderBy?: RecommendationCandidateGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, RecommendationCandidateGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetRecommendationCandidateGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the RecommendationCandidate model
   */
  readonly fields: RecommendationCandidateFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for RecommendationCandidate.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__RecommendationCandidateClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the RecommendationCandidate model
   */
  interface RecommendationCandidateFieldRefs {
    readonly id: FieldRef<"RecommendationCandidate", 'String'>
    readonly authorId: FieldRef<"RecommendationCandidate", 'String'>
    readonly surface: FieldRef<"RecommendationCandidate", 'String'>
    readonly title: FieldRef<"RecommendationCandidate", 'String'>
    readonly tags: FieldRef<"RecommendationCandidate", 'String[]'>
    readonly engagement: FieldRef<"RecommendationCandidate", 'Float'>
    readonly freshnessMs: FieldRef<"RecommendationCandidate", 'Int'>
    readonly createdAt: FieldRef<"RecommendationCandidate", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * RecommendationCandidate findUnique
   */
  export type RecommendationCandidateFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationCandidate
     */
    select?: RecommendationCandidateSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RecommendationCandidate
     */
    omit?: RecommendationCandidateOmit<ExtArgs> | null
    /**
     * Filter, which RecommendationCandidate to fetch.
     */
    where: RecommendationCandidateWhereUniqueInput
  }

  /**
   * RecommendationCandidate findUniqueOrThrow
   */
  export type RecommendationCandidateFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationCandidate
     */
    select?: RecommendationCandidateSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RecommendationCandidate
     */
    omit?: RecommendationCandidateOmit<ExtArgs> | null
    /**
     * Filter, which RecommendationCandidate to fetch.
     */
    where: RecommendationCandidateWhereUniqueInput
  }

  /**
   * RecommendationCandidate findFirst
   */
  export type RecommendationCandidateFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationCandidate
     */
    select?: RecommendationCandidateSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RecommendationCandidate
     */
    omit?: RecommendationCandidateOmit<ExtArgs> | null
    /**
     * Filter, which RecommendationCandidate to fetch.
     */
    where?: RecommendationCandidateWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RecommendationCandidates to fetch.
     */
    orderBy?: RecommendationCandidateOrderByWithRelationInput | RecommendationCandidateOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for RecommendationCandidates.
     */
    cursor?: RecommendationCandidateWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RecommendationCandidates from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RecommendationCandidates.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of RecommendationCandidates.
     */
    distinct?: RecommendationCandidateScalarFieldEnum | RecommendationCandidateScalarFieldEnum[]
  }

  /**
   * RecommendationCandidate findFirstOrThrow
   */
  export type RecommendationCandidateFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationCandidate
     */
    select?: RecommendationCandidateSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RecommendationCandidate
     */
    omit?: RecommendationCandidateOmit<ExtArgs> | null
    /**
     * Filter, which RecommendationCandidate to fetch.
     */
    where?: RecommendationCandidateWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RecommendationCandidates to fetch.
     */
    orderBy?: RecommendationCandidateOrderByWithRelationInput | RecommendationCandidateOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for RecommendationCandidates.
     */
    cursor?: RecommendationCandidateWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RecommendationCandidates from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RecommendationCandidates.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of RecommendationCandidates.
     */
    distinct?: RecommendationCandidateScalarFieldEnum | RecommendationCandidateScalarFieldEnum[]
  }

  /**
   * RecommendationCandidate findMany
   */
  export type RecommendationCandidateFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationCandidate
     */
    select?: RecommendationCandidateSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RecommendationCandidate
     */
    omit?: RecommendationCandidateOmit<ExtArgs> | null
    /**
     * Filter, which RecommendationCandidates to fetch.
     */
    where?: RecommendationCandidateWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RecommendationCandidates to fetch.
     */
    orderBy?: RecommendationCandidateOrderByWithRelationInput | RecommendationCandidateOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing RecommendationCandidates.
     */
    cursor?: RecommendationCandidateWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RecommendationCandidates from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RecommendationCandidates.
     */
    skip?: number
    distinct?: RecommendationCandidateScalarFieldEnum | RecommendationCandidateScalarFieldEnum[]
  }

  /**
   * RecommendationCandidate create
   */
  export type RecommendationCandidateCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationCandidate
     */
    select?: RecommendationCandidateSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RecommendationCandidate
     */
    omit?: RecommendationCandidateOmit<ExtArgs> | null
    /**
     * The data needed to create a RecommendationCandidate.
     */
    data: XOR<RecommendationCandidateCreateInput, RecommendationCandidateUncheckedCreateInput>
  }

  /**
   * RecommendationCandidate createMany
   */
  export type RecommendationCandidateCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many RecommendationCandidates.
     */
    data: RecommendationCandidateCreateManyInput | RecommendationCandidateCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * RecommendationCandidate createManyAndReturn
   */
  export type RecommendationCandidateCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationCandidate
     */
    select?: RecommendationCandidateSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the RecommendationCandidate
     */
    omit?: RecommendationCandidateOmit<ExtArgs> | null
    /**
     * The data used to create many RecommendationCandidates.
     */
    data: RecommendationCandidateCreateManyInput | RecommendationCandidateCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * RecommendationCandidate update
   */
  export type RecommendationCandidateUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationCandidate
     */
    select?: RecommendationCandidateSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RecommendationCandidate
     */
    omit?: RecommendationCandidateOmit<ExtArgs> | null
    /**
     * The data needed to update a RecommendationCandidate.
     */
    data: XOR<RecommendationCandidateUpdateInput, RecommendationCandidateUncheckedUpdateInput>
    /**
     * Choose, which RecommendationCandidate to update.
     */
    where: RecommendationCandidateWhereUniqueInput
  }

  /**
   * RecommendationCandidate updateMany
   */
  export type RecommendationCandidateUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update RecommendationCandidates.
     */
    data: XOR<RecommendationCandidateUpdateManyMutationInput, RecommendationCandidateUncheckedUpdateManyInput>
    /**
     * Filter which RecommendationCandidates to update
     */
    where?: RecommendationCandidateWhereInput
    /**
     * Limit how many RecommendationCandidates to update.
     */
    limit?: number
  }

  /**
   * RecommendationCandidate updateManyAndReturn
   */
  export type RecommendationCandidateUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationCandidate
     */
    select?: RecommendationCandidateSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the RecommendationCandidate
     */
    omit?: RecommendationCandidateOmit<ExtArgs> | null
    /**
     * The data used to update RecommendationCandidates.
     */
    data: XOR<RecommendationCandidateUpdateManyMutationInput, RecommendationCandidateUncheckedUpdateManyInput>
    /**
     * Filter which RecommendationCandidates to update
     */
    where?: RecommendationCandidateWhereInput
    /**
     * Limit how many RecommendationCandidates to update.
     */
    limit?: number
  }

  /**
   * RecommendationCandidate upsert
   */
  export type RecommendationCandidateUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationCandidate
     */
    select?: RecommendationCandidateSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RecommendationCandidate
     */
    omit?: RecommendationCandidateOmit<ExtArgs> | null
    /**
     * The filter to search for the RecommendationCandidate to update in case it exists.
     */
    where: RecommendationCandidateWhereUniqueInput
    /**
     * In case the RecommendationCandidate found by the `where` argument doesn't exist, create a new RecommendationCandidate with this data.
     */
    create: XOR<RecommendationCandidateCreateInput, RecommendationCandidateUncheckedCreateInput>
    /**
     * In case the RecommendationCandidate was found with the provided `where` argument, update it with this data.
     */
    update: XOR<RecommendationCandidateUpdateInput, RecommendationCandidateUncheckedUpdateInput>
  }

  /**
   * RecommendationCandidate delete
   */
  export type RecommendationCandidateDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationCandidate
     */
    select?: RecommendationCandidateSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RecommendationCandidate
     */
    omit?: RecommendationCandidateOmit<ExtArgs> | null
    /**
     * Filter which RecommendationCandidate to delete.
     */
    where: RecommendationCandidateWhereUniqueInput
  }

  /**
   * RecommendationCandidate deleteMany
   */
  export type RecommendationCandidateDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which RecommendationCandidates to delete
     */
    where?: RecommendationCandidateWhereInput
    /**
     * Limit how many RecommendationCandidates to delete.
     */
    limit?: number
  }

  /**
   * RecommendationCandidate without action
   */
  export type RecommendationCandidateDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationCandidate
     */
    select?: RecommendationCandidateSelect<ExtArgs> | null
    /**
     * Omit specific fields from the RecommendationCandidate
     */
    omit?: RecommendationCandidateOmit<ExtArgs> | null
  }


  /**
   * Model CreatorBioProfile
   */

  export type AggregateCreatorBioProfile = {
    _count: CreatorBioProfileCountAggregateOutputType | null
    _min: CreatorBioProfileMinAggregateOutputType | null
    _max: CreatorBioProfileMaxAggregateOutputType | null
  }

  export type CreatorBioProfileMinAggregateOutputType = {
    userId: string | null
    headline: string | null
    updatedAt: Date | null
  }

  export type CreatorBioProfileMaxAggregateOutputType = {
    userId: string | null
    headline: string | null
    updatedAt: Date | null
  }

  export type CreatorBioProfileCountAggregateOutputType = {
    userId: number
    headline: number
    links: number
    updatedAt: number
    _all: number
  }


  export type CreatorBioProfileMinAggregateInputType = {
    userId?: true
    headline?: true
    updatedAt?: true
  }

  export type CreatorBioProfileMaxAggregateInputType = {
    userId?: true
    headline?: true
    updatedAt?: true
  }

  export type CreatorBioProfileCountAggregateInputType = {
    userId?: true
    headline?: true
    links?: true
    updatedAt?: true
    _all?: true
  }

  export type CreatorBioProfileAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CreatorBioProfile to aggregate.
     */
    where?: CreatorBioProfileWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorBioProfiles to fetch.
     */
    orderBy?: CreatorBioProfileOrderByWithRelationInput | CreatorBioProfileOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CreatorBioProfileWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorBioProfiles from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorBioProfiles.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned CreatorBioProfiles
    **/
    _count?: true | CreatorBioProfileCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CreatorBioProfileMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CreatorBioProfileMaxAggregateInputType
  }

  export type GetCreatorBioProfileAggregateType<T extends CreatorBioProfileAggregateArgs> = {
        [P in keyof T & keyof AggregateCreatorBioProfile]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCreatorBioProfile[P]>
      : GetScalarType<T[P], AggregateCreatorBioProfile[P]>
  }




  export type CreatorBioProfileGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CreatorBioProfileWhereInput
    orderBy?: CreatorBioProfileOrderByWithAggregationInput | CreatorBioProfileOrderByWithAggregationInput[]
    by: CreatorBioProfileScalarFieldEnum[] | CreatorBioProfileScalarFieldEnum
    having?: CreatorBioProfileScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CreatorBioProfileCountAggregateInputType | true
    _min?: CreatorBioProfileMinAggregateInputType
    _max?: CreatorBioProfileMaxAggregateInputType
  }

  export type CreatorBioProfileGroupByOutputType = {
    userId: string
    headline: string
    links: JsonValue
    updatedAt: Date
    _count: CreatorBioProfileCountAggregateOutputType | null
    _min: CreatorBioProfileMinAggregateOutputType | null
    _max: CreatorBioProfileMaxAggregateOutputType | null
  }

  type GetCreatorBioProfileGroupByPayload<T extends CreatorBioProfileGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CreatorBioProfileGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CreatorBioProfileGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CreatorBioProfileGroupByOutputType[P]>
            : GetScalarType<T[P], CreatorBioProfileGroupByOutputType[P]>
        }
      >
    >


  export type CreatorBioProfileSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    headline?: boolean
    links?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["creatorBioProfile"]>

  export type CreatorBioProfileSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    headline?: boolean
    links?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["creatorBioProfile"]>

  export type CreatorBioProfileSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    headline?: boolean
    links?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["creatorBioProfile"]>

  export type CreatorBioProfileSelectScalar = {
    userId?: boolean
    headline?: boolean
    links?: boolean
    updatedAt?: boolean
  }

  export type CreatorBioProfileOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"userId" | "headline" | "links" | "updatedAt", ExtArgs["result"]["creatorBioProfile"]>

  export type $CreatorBioProfilePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "CreatorBioProfile"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      userId: string
      headline: string
      links: Prisma.JsonValue
      updatedAt: Date
    }, ExtArgs["result"]["creatorBioProfile"]>
    composites: {}
  }

  type CreatorBioProfileGetPayload<S extends boolean | null | undefined | CreatorBioProfileDefaultArgs> = $Result.GetResult<Prisma.$CreatorBioProfilePayload, S>

  type CreatorBioProfileCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CreatorBioProfileFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CreatorBioProfileCountAggregateInputType | true
    }

  export interface CreatorBioProfileDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['CreatorBioProfile'], meta: { name: 'CreatorBioProfile' } }
    /**
     * Find zero or one CreatorBioProfile that matches the filter.
     * @param {CreatorBioProfileFindUniqueArgs} args - Arguments to find a CreatorBioProfile
     * @example
     * // Get one CreatorBioProfile
     * const creatorBioProfile = await prisma.creatorBioProfile.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CreatorBioProfileFindUniqueArgs>(args: SelectSubset<T, CreatorBioProfileFindUniqueArgs<ExtArgs>>): Prisma__CreatorBioProfileClient<$Result.GetResult<Prisma.$CreatorBioProfilePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one CreatorBioProfile that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CreatorBioProfileFindUniqueOrThrowArgs} args - Arguments to find a CreatorBioProfile
     * @example
     * // Get one CreatorBioProfile
     * const creatorBioProfile = await prisma.creatorBioProfile.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CreatorBioProfileFindUniqueOrThrowArgs>(args: SelectSubset<T, CreatorBioProfileFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CreatorBioProfileClient<$Result.GetResult<Prisma.$CreatorBioProfilePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CreatorBioProfile that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorBioProfileFindFirstArgs} args - Arguments to find a CreatorBioProfile
     * @example
     * // Get one CreatorBioProfile
     * const creatorBioProfile = await prisma.creatorBioProfile.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CreatorBioProfileFindFirstArgs>(args?: SelectSubset<T, CreatorBioProfileFindFirstArgs<ExtArgs>>): Prisma__CreatorBioProfileClient<$Result.GetResult<Prisma.$CreatorBioProfilePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CreatorBioProfile that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorBioProfileFindFirstOrThrowArgs} args - Arguments to find a CreatorBioProfile
     * @example
     * // Get one CreatorBioProfile
     * const creatorBioProfile = await prisma.creatorBioProfile.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CreatorBioProfileFindFirstOrThrowArgs>(args?: SelectSubset<T, CreatorBioProfileFindFirstOrThrowArgs<ExtArgs>>): Prisma__CreatorBioProfileClient<$Result.GetResult<Prisma.$CreatorBioProfilePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more CreatorBioProfiles that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorBioProfileFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all CreatorBioProfiles
     * const creatorBioProfiles = await prisma.creatorBioProfile.findMany()
     * 
     * // Get first 10 CreatorBioProfiles
     * const creatorBioProfiles = await prisma.creatorBioProfile.findMany({ take: 10 })
     * 
     * // Only select the `userId`
     * const creatorBioProfileWithUserIdOnly = await prisma.creatorBioProfile.findMany({ select: { userId: true } })
     * 
     */
    findMany<T extends CreatorBioProfileFindManyArgs>(args?: SelectSubset<T, CreatorBioProfileFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorBioProfilePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a CreatorBioProfile.
     * @param {CreatorBioProfileCreateArgs} args - Arguments to create a CreatorBioProfile.
     * @example
     * // Create one CreatorBioProfile
     * const CreatorBioProfile = await prisma.creatorBioProfile.create({
     *   data: {
     *     // ... data to create a CreatorBioProfile
     *   }
     * })
     * 
     */
    create<T extends CreatorBioProfileCreateArgs>(args: SelectSubset<T, CreatorBioProfileCreateArgs<ExtArgs>>): Prisma__CreatorBioProfileClient<$Result.GetResult<Prisma.$CreatorBioProfilePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many CreatorBioProfiles.
     * @param {CreatorBioProfileCreateManyArgs} args - Arguments to create many CreatorBioProfiles.
     * @example
     * // Create many CreatorBioProfiles
     * const creatorBioProfile = await prisma.creatorBioProfile.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CreatorBioProfileCreateManyArgs>(args?: SelectSubset<T, CreatorBioProfileCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many CreatorBioProfiles and returns the data saved in the database.
     * @param {CreatorBioProfileCreateManyAndReturnArgs} args - Arguments to create many CreatorBioProfiles.
     * @example
     * // Create many CreatorBioProfiles
     * const creatorBioProfile = await prisma.creatorBioProfile.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many CreatorBioProfiles and only return the `userId`
     * const creatorBioProfileWithUserIdOnly = await prisma.creatorBioProfile.createManyAndReturn({
     *   select: { userId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends CreatorBioProfileCreateManyAndReturnArgs>(args?: SelectSubset<T, CreatorBioProfileCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorBioProfilePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a CreatorBioProfile.
     * @param {CreatorBioProfileDeleteArgs} args - Arguments to delete one CreatorBioProfile.
     * @example
     * // Delete one CreatorBioProfile
     * const CreatorBioProfile = await prisma.creatorBioProfile.delete({
     *   where: {
     *     // ... filter to delete one CreatorBioProfile
     *   }
     * })
     * 
     */
    delete<T extends CreatorBioProfileDeleteArgs>(args: SelectSubset<T, CreatorBioProfileDeleteArgs<ExtArgs>>): Prisma__CreatorBioProfileClient<$Result.GetResult<Prisma.$CreatorBioProfilePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one CreatorBioProfile.
     * @param {CreatorBioProfileUpdateArgs} args - Arguments to update one CreatorBioProfile.
     * @example
     * // Update one CreatorBioProfile
     * const creatorBioProfile = await prisma.creatorBioProfile.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CreatorBioProfileUpdateArgs>(args: SelectSubset<T, CreatorBioProfileUpdateArgs<ExtArgs>>): Prisma__CreatorBioProfileClient<$Result.GetResult<Prisma.$CreatorBioProfilePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more CreatorBioProfiles.
     * @param {CreatorBioProfileDeleteManyArgs} args - Arguments to filter CreatorBioProfiles to delete.
     * @example
     * // Delete a few CreatorBioProfiles
     * const { count } = await prisma.creatorBioProfile.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CreatorBioProfileDeleteManyArgs>(args?: SelectSubset<T, CreatorBioProfileDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CreatorBioProfiles.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorBioProfileUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many CreatorBioProfiles
     * const creatorBioProfile = await prisma.creatorBioProfile.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CreatorBioProfileUpdateManyArgs>(args: SelectSubset<T, CreatorBioProfileUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CreatorBioProfiles and returns the data updated in the database.
     * @param {CreatorBioProfileUpdateManyAndReturnArgs} args - Arguments to update many CreatorBioProfiles.
     * @example
     * // Update many CreatorBioProfiles
     * const creatorBioProfile = await prisma.creatorBioProfile.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more CreatorBioProfiles and only return the `userId`
     * const creatorBioProfileWithUserIdOnly = await prisma.creatorBioProfile.updateManyAndReturn({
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
    updateManyAndReturn<T extends CreatorBioProfileUpdateManyAndReturnArgs>(args: SelectSubset<T, CreatorBioProfileUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorBioProfilePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one CreatorBioProfile.
     * @param {CreatorBioProfileUpsertArgs} args - Arguments to update or create a CreatorBioProfile.
     * @example
     * // Update or create a CreatorBioProfile
     * const creatorBioProfile = await prisma.creatorBioProfile.upsert({
     *   create: {
     *     // ... data to create a CreatorBioProfile
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the CreatorBioProfile we want to update
     *   }
     * })
     */
    upsert<T extends CreatorBioProfileUpsertArgs>(args: SelectSubset<T, CreatorBioProfileUpsertArgs<ExtArgs>>): Prisma__CreatorBioProfileClient<$Result.GetResult<Prisma.$CreatorBioProfilePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of CreatorBioProfiles.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorBioProfileCountArgs} args - Arguments to filter CreatorBioProfiles to count.
     * @example
     * // Count the number of CreatorBioProfiles
     * const count = await prisma.creatorBioProfile.count({
     *   where: {
     *     // ... the filter for the CreatorBioProfiles we want to count
     *   }
     * })
    **/
    count<T extends CreatorBioProfileCountArgs>(
      args?: Subset<T, CreatorBioProfileCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CreatorBioProfileCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a CreatorBioProfile.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorBioProfileAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends CreatorBioProfileAggregateArgs>(args: Subset<T, CreatorBioProfileAggregateArgs>): Prisma.PrismaPromise<GetCreatorBioProfileAggregateType<T>>

    /**
     * Group by CreatorBioProfile.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorBioProfileGroupByArgs} args - Group by arguments.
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
      T extends CreatorBioProfileGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CreatorBioProfileGroupByArgs['orderBy'] }
        : { orderBy?: CreatorBioProfileGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, CreatorBioProfileGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCreatorBioProfileGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the CreatorBioProfile model
   */
  readonly fields: CreatorBioProfileFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for CreatorBioProfile.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CreatorBioProfileClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the CreatorBioProfile model
   */
  interface CreatorBioProfileFieldRefs {
    readonly userId: FieldRef<"CreatorBioProfile", 'String'>
    readonly headline: FieldRef<"CreatorBioProfile", 'String'>
    readonly links: FieldRef<"CreatorBioProfile", 'Json'>
    readonly updatedAt: FieldRef<"CreatorBioProfile", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * CreatorBioProfile findUnique
   */
  export type CreatorBioProfileFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorBioProfile
     */
    select?: CreatorBioProfileSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorBioProfile
     */
    omit?: CreatorBioProfileOmit<ExtArgs> | null
    /**
     * Filter, which CreatorBioProfile to fetch.
     */
    where: CreatorBioProfileWhereUniqueInput
  }

  /**
   * CreatorBioProfile findUniqueOrThrow
   */
  export type CreatorBioProfileFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorBioProfile
     */
    select?: CreatorBioProfileSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorBioProfile
     */
    omit?: CreatorBioProfileOmit<ExtArgs> | null
    /**
     * Filter, which CreatorBioProfile to fetch.
     */
    where: CreatorBioProfileWhereUniqueInput
  }

  /**
   * CreatorBioProfile findFirst
   */
  export type CreatorBioProfileFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorBioProfile
     */
    select?: CreatorBioProfileSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorBioProfile
     */
    omit?: CreatorBioProfileOmit<ExtArgs> | null
    /**
     * Filter, which CreatorBioProfile to fetch.
     */
    where?: CreatorBioProfileWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorBioProfiles to fetch.
     */
    orderBy?: CreatorBioProfileOrderByWithRelationInput | CreatorBioProfileOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CreatorBioProfiles.
     */
    cursor?: CreatorBioProfileWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorBioProfiles from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorBioProfiles.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CreatorBioProfiles.
     */
    distinct?: CreatorBioProfileScalarFieldEnum | CreatorBioProfileScalarFieldEnum[]
  }

  /**
   * CreatorBioProfile findFirstOrThrow
   */
  export type CreatorBioProfileFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorBioProfile
     */
    select?: CreatorBioProfileSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorBioProfile
     */
    omit?: CreatorBioProfileOmit<ExtArgs> | null
    /**
     * Filter, which CreatorBioProfile to fetch.
     */
    where?: CreatorBioProfileWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorBioProfiles to fetch.
     */
    orderBy?: CreatorBioProfileOrderByWithRelationInput | CreatorBioProfileOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CreatorBioProfiles.
     */
    cursor?: CreatorBioProfileWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorBioProfiles from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorBioProfiles.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CreatorBioProfiles.
     */
    distinct?: CreatorBioProfileScalarFieldEnum | CreatorBioProfileScalarFieldEnum[]
  }

  /**
   * CreatorBioProfile findMany
   */
  export type CreatorBioProfileFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorBioProfile
     */
    select?: CreatorBioProfileSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorBioProfile
     */
    omit?: CreatorBioProfileOmit<ExtArgs> | null
    /**
     * Filter, which CreatorBioProfiles to fetch.
     */
    where?: CreatorBioProfileWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorBioProfiles to fetch.
     */
    orderBy?: CreatorBioProfileOrderByWithRelationInput | CreatorBioProfileOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing CreatorBioProfiles.
     */
    cursor?: CreatorBioProfileWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorBioProfiles from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorBioProfiles.
     */
    skip?: number
    distinct?: CreatorBioProfileScalarFieldEnum | CreatorBioProfileScalarFieldEnum[]
  }

  /**
   * CreatorBioProfile create
   */
  export type CreatorBioProfileCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorBioProfile
     */
    select?: CreatorBioProfileSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorBioProfile
     */
    omit?: CreatorBioProfileOmit<ExtArgs> | null
    /**
     * The data needed to create a CreatorBioProfile.
     */
    data: XOR<CreatorBioProfileCreateInput, CreatorBioProfileUncheckedCreateInput>
  }

  /**
   * CreatorBioProfile createMany
   */
  export type CreatorBioProfileCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many CreatorBioProfiles.
     */
    data: CreatorBioProfileCreateManyInput | CreatorBioProfileCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CreatorBioProfile createManyAndReturn
   */
  export type CreatorBioProfileCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorBioProfile
     */
    select?: CreatorBioProfileSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorBioProfile
     */
    omit?: CreatorBioProfileOmit<ExtArgs> | null
    /**
     * The data used to create many CreatorBioProfiles.
     */
    data: CreatorBioProfileCreateManyInput | CreatorBioProfileCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CreatorBioProfile update
   */
  export type CreatorBioProfileUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorBioProfile
     */
    select?: CreatorBioProfileSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorBioProfile
     */
    omit?: CreatorBioProfileOmit<ExtArgs> | null
    /**
     * The data needed to update a CreatorBioProfile.
     */
    data: XOR<CreatorBioProfileUpdateInput, CreatorBioProfileUncheckedUpdateInput>
    /**
     * Choose, which CreatorBioProfile to update.
     */
    where: CreatorBioProfileWhereUniqueInput
  }

  /**
   * CreatorBioProfile updateMany
   */
  export type CreatorBioProfileUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update CreatorBioProfiles.
     */
    data: XOR<CreatorBioProfileUpdateManyMutationInput, CreatorBioProfileUncheckedUpdateManyInput>
    /**
     * Filter which CreatorBioProfiles to update
     */
    where?: CreatorBioProfileWhereInput
    /**
     * Limit how many CreatorBioProfiles to update.
     */
    limit?: number
  }

  /**
   * CreatorBioProfile updateManyAndReturn
   */
  export type CreatorBioProfileUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorBioProfile
     */
    select?: CreatorBioProfileSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorBioProfile
     */
    omit?: CreatorBioProfileOmit<ExtArgs> | null
    /**
     * The data used to update CreatorBioProfiles.
     */
    data: XOR<CreatorBioProfileUpdateManyMutationInput, CreatorBioProfileUncheckedUpdateManyInput>
    /**
     * Filter which CreatorBioProfiles to update
     */
    where?: CreatorBioProfileWhereInput
    /**
     * Limit how many CreatorBioProfiles to update.
     */
    limit?: number
  }

  /**
   * CreatorBioProfile upsert
   */
  export type CreatorBioProfileUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorBioProfile
     */
    select?: CreatorBioProfileSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorBioProfile
     */
    omit?: CreatorBioProfileOmit<ExtArgs> | null
    /**
     * The filter to search for the CreatorBioProfile to update in case it exists.
     */
    where: CreatorBioProfileWhereUniqueInput
    /**
     * In case the CreatorBioProfile found by the `where` argument doesn't exist, create a new CreatorBioProfile with this data.
     */
    create: XOR<CreatorBioProfileCreateInput, CreatorBioProfileUncheckedCreateInput>
    /**
     * In case the CreatorBioProfile was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CreatorBioProfileUpdateInput, CreatorBioProfileUncheckedUpdateInput>
  }

  /**
   * CreatorBioProfile delete
   */
  export type CreatorBioProfileDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorBioProfile
     */
    select?: CreatorBioProfileSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorBioProfile
     */
    omit?: CreatorBioProfileOmit<ExtArgs> | null
    /**
     * Filter which CreatorBioProfile to delete.
     */
    where: CreatorBioProfileWhereUniqueInput
  }

  /**
   * CreatorBioProfile deleteMany
   */
  export type CreatorBioProfileDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CreatorBioProfiles to delete
     */
    where?: CreatorBioProfileWhereInput
    /**
     * Limit how many CreatorBioProfiles to delete.
     */
    limit?: number
  }

  /**
   * CreatorBioProfile without action
   */
  export type CreatorBioProfileDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorBioProfile
     */
    select?: CreatorBioProfileSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorBioProfile
     */
    omit?: CreatorBioProfileOmit<ExtArgs> | null
  }


  /**
   * Model CreatorSubscription
   */

  export type AggregateCreatorSubscription = {
    _count: CreatorSubscriptionCountAggregateOutputType | null
    _min: CreatorSubscriptionMinAggregateOutputType | null
    _max: CreatorSubscriptionMaxAggregateOutputType | null
  }

  export type CreatorSubscriptionMinAggregateOutputType = {
    id: string | null
    subscriberId: string | null
    creatorId: string | null
    tier: string | null
    testMode: boolean | null
    createdAt: Date | null
  }

  export type CreatorSubscriptionMaxAggregateOutputType = {
    id: string | null
    subscriberId: string | null
    creatorId: string | null
    tier: string | null
    testMode: boolean | null
    createdAt: Date | null
  }

  export type CreatorSubscriptionCountAggregateOutputType = {
    id: number
    subscriberId: number
    creatorId: number
    tier: number
    testMode: number
    createdAt: number
    _all: number
  }


  export type CreatorSubscriptionMinAggregateInputType = {
    id?: true
    subscriberId?: true
    creatorId?: true
    tier?: true
    testMode?: true
    createdAt?: true
  }

  export type CreatorSubscriptionMaxAggregateInputType = {
    id?: true
    subscriberId?: true
    creatorId?: true
    tier?: true
    testMode?: true
    createdAt?: true
  }

  export type CreatorSubscriptionCountAggregateInputType = {
    id?: true
    subscriberId?: true
    creatorId?: true
    tier?: true
    testMode?: true
    createdAt?: true
    _all?: true
  }

  export type CreatorSubscriptionAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CreatorSubscription to aggregate.
     */
    where?: CreatorSubscriptionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorSubscriptions to fetch.
     */
    orderBy?: CreatorSubscriptionOrderByWithRelationInput | CreatorSubscriptionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CreatorSubscriptionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorSubscriptions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorSubscriptions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned CreatorSubscriptions
    **/
    _count?: true | CreatorSubscriptionCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CreatorSubscriptionMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CreatorSubscriptionMaxAggregateInputType
  }

  export type GetCreatorSubscriptionAggregateType<T extends CreatorSubscriptionAggregateArgs> = {
        [P in keyof T & keyof AggregateCreatorSubscription]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCreatorSubscription[P]>
      : GetScalarType<T[P], AggregateCreatorSubscription[P]>
  }




  export type CreatorSubscriptionGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CreatorSubscriptionWhereInput
    orderBy?: CreatorSubscriptionOrderByWithAggregationInput | CreatorSubscriptionOrderByWithAggregationInput[]
    by: CreatorSubscriptionScalarFieldEnum[] | CreatorSubscriptionScalarFieldEnum
    having?: CreatorSubscriptionScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CreatorSubscriptionCountAggregateInputType | true
    _min?: CreatorSubscriptionMinAggregateInputType
    _max?: CreatorSubscriptionMaxAggregateInputType
  }

  export type CreatorSubscriptionGroupByOutputType = {
    id: string
    subscriberId: string
    creatorId: string
    tier: string
    testMode: boolean
    createdAt: Date
    _count: CreatorSubscriptionCountAggregateOutputType | null
    _min: CreatorSubscriptionMinAggregateOutputType | null
    _max: CreatorSubscriptionMaxAggregateOutputType | null
  }

  type GetCreatorSubscriptionGroupByPayload<T extends CreatorSubscriptionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CreatorSubscriptionGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CreatorSubscriptionGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CreatorSubscriptionGroupByOutputType[P]>
            : GetScalarType<T[P], CreatorSubscriptionGroupByOutputType[P]>
        }
      >
    >


  export type CreatorSubscriptionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    subscriberId?: boolean
    creatorId?: boolean
    tier?: boolean
    testMode?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["creatorSubscription"]>

  export type CreatorSubscriptionSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    subscriberId?: boolean
    creatorId?: boolean
    tier?: boolean
    testMode?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["creatorSubscription"]>

  export type CreatorSubscriptionSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    subscriberId?: boolean
    creatorId?: boolean
    tier?: boolean
    testMode?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["creatorSubscription"]>

  export type CreatorSubscriptionSelectScalar = {
    id?: boolean
    subscriberId?: boolean
    creatorId?: boolean
    tier?: boolean
    testMode?: boolean
    createdAt?: boolean
  }

  export type CreatorSubscriptionOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "subscriberId" | "creatorId" | "tier" | "testMode" | "createdAt", ExtArgs["result"]["creatorSubscription"]>

  export type $CreatorSubscriptionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "CreatorSubscription"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      subscriberId: string
      creatorId: string
      tier: string
      testMode: boolean
      createdAt: Date
    }, ExtArgs["result"]["creatorSubscription"]>
    composites: {}
  }

  type CreatorSubscriptionGetPayload<S extends boolean | null | undefined | CreatorSubscriptionDefaultArgs> = $Result.GetResult<Prisma.$CreatorSubscriptionPayload, S>

  type CreatorSubscriptionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CreatorSubscriptionFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CreatorSubscriptionCountAggregateInputType | true
    }

  export interface CreatorSubscriptionDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['CreatorSubscription'], meta: { name: 'CreatorSubscription' } }
    /**
     * Find zero or one CreatorSubscription that matches the filter.
     * @param {CreatorSubscriptionFindUniqueArgs} args - Arguments to find a CreatorSubscription
     * @example
     * // Get one CreatorSubscription
     * const creatorSubscription = await prisma.creatorSubscription.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CreatorSubscriptionFindUniqueArgs>(args: SelectSubset<T, CreatorSubscriptionFindUniqueArgs<ExtArgs>>): Prisma__CreatorSubscriptionClient<$Result.GetResult<Prisma.$CreatorSubscriptionPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one CreatorSubscription that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CreatorSubscriptionFindUniqueOrThrowArgs} args - Arguments to find a CreatorSubscription
     * @example
     * // Get one CreatorSubscription
     * const creatorSubscription = await prisma.creatorSubscription.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CreatorSubscriptionFindUniqueOrThrowArgs>(args: SelectSubset<T, CreatorSubscriptionFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CreatorSubscriptionClient<$Result.GetResult<Prisma.$CreatorSubscriptionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CreatorSubscription that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorSubscriptionFindFirstArgs} args - Arguments to find a CreatorSubscription
     * @example
     * // Get one CreatorSubscription
     * const creatorSubscription = await prisma.creatorSubscription.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CreatorSubscriptionFindFirstArgs>(args?: SelectSubset<T, CreatorSubscriptionFindFirstArgs<ExtArgs>>): Prisma__CreatorSubscriptionClient<$Result.GetResult<Prisma.$CreatorSubscriptionPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CreatorSubscription that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorSubscriptionFindFirstOrThrowArgs} args - Arguments to find a CreatorSubscription
     * @example
     * // Get one CreatorSubscription
     * const creatorSubscription = await prisma.creatorSubscription.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CreatorSubscriptionFindFirstOrThrowArgs>(args?: SelectSubset<T, CreatorSubscriptionFindFirstOrThrowArgs<ExtArgs>>): Prisma__CreatorSubscriptionClient<$Result.GetResult<Prisma.$CreatorSubscriptionPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more CreatorSubscriptions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorSubscriptionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all CreatorSubscriptions
     * const creatorSubscriptions = await prisma.creatorSubscription.findMany()
     * 
     * // Get first 10 CreatorSubscriptions
     * const creatorSubscriptions = await prisma.creatorSubscription.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const creatorSubscriptionWithIdOnly = await prisma.creatorSubscription.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends CreatorSubscriptionFindManyArgs>(args?: SelectSubset<T, CreatorSubscriptionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorSubscriptionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a CreatorSubscription.
     * @param {CreatorSubscriptionCreateArgs} args - Arguments to create a CreatorSubscription.
     * @example
     * // Create one CreatorSubscription
     * const CreatorSubscription = await prisma.creatorSubscription.create({
     *   data: {
     *     // ... data to create a CreatorSubscription
     *   }
     * })
     * 
     */
    create<T extends CreatorSubscriptionCreateArgs>(args: SelectSubset<T, CreatorSubscriptionCreateArgs<ExtArgs>>): Prisma__CreatorSubscriptionClient<$Result.GetResult<Prisma.$CreatorSubscriptionPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many CreatorSubscriptions.
     * @param {CreatorSubscriptionCreateManyArgs} args - Arguments to create many CreatorSubscriptions.
     * @example
     * // Create many CreatorSubscriptions
     * const creatorSubscription = await prisma.creatorSubscription.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CreatorSubscriptionCreateManyArgs>(args?: SelectSubset<T, CreatorSubscriptionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many CreatorSubscriptions and returns the data saved in the database.
     * @param {CreatorSubscriptionCreateManyAndReturnArgs} args - Arguments to create many CreatorSubscriptions.
     * @example
     * // Create many CreatorSubscriptions
     * const creatorSubscription = await prisma.creatorSubscription.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many CreatorSubscriptions and only return the `id`
     * const creatorSubscriptionWithIdOnly = await prisma.creatorSubscription.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends CreatorSubscriptionCreateManyAndReturnArgs>(args?: SelectSubset<T, CreatorSubscriptionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorSubscriptionPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a CreatorSubscription.
     * @param {CreatorSubscriptionDeleteArgs} args - Arguments to delete one CreatorSubscription.
     * @example
     * // Delete one CreatorSubscription
     * const CreatorSubscription = await prisma.creatorSubscription.delete({
     *   where: {
     *     // ... filter to delete one CreatorSubscription
     *   }
     * })
     * 
     */
    delete<T extends CreatorSubscriptionDeleteArgs>(args: SelectSubset<T, CreatorSubscriptionDeleteArgs<ExtArgs>>): Prisma__CreatorSubscriptionClient<$Result.GetResult<Prisma.$CreatorSubscriptionPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one CreatorSubscription.
     * @param {CreatorSubscriptionUpdateArgs} args - Arguments to update one CreatorSubscription.
     * @example
     * // Update one CreatorSubscription
     * const creatorSubscription = await prisma.creatorSubscription.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CreatorSubscriptionUpdateArgs>(args: SelectSubset<T, CreatorSubscriptionUpdateArgs<ExtArgs>>): Prisma__CreatorSubscriptionClient<$Result.GetResult<Prisma.$CreatorSubscriptionPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more CreatorSubscriptions.
     * @param {CreatorSubscriptionDeleteManyArgs} args - Arguments to filter CreatorSubscriptions to delete.
     * @example
     * // Delete a few CreatorSubscriptions
     * const { count } = await prisma.creatorSubscription.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CreatorSubscriptionDeleteManyArgs>(args?: SelectSubset<T, CreatorSubscriptionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CreatorSubscriptions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorSubscriptionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many CreatorSubscriptions
     * const creatorSubscription = await prisma.creatorSubscription.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CreatorSubscriptionUpdateManyArgs>(args: SelectSubset<T, CreatorSubscriptionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CreatorSubscriptions and returns the data updated in the database.
     * @param {CreatorSubscriptionUpdateManyAndReturnArgs} args - Arguments to update many CreatorSubscriptions.
     * @example
     * // Update many CreatorSubscriptions
     * const creatorSubscription = await prisma.creatorSubscription.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more CreatorSubscriptions and only return the `id`
     * const creatorSubscriptionWithIdOnly = await prisma.creatorSubscription.updateManyAndReturn({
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
    updateManyAndReturn<T extends CreatorSubscriptionUpdateManyAndReturnArgs>(args: SelectSubset<T, CreatorSubscriptionUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorSubscriptionPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one CreatorSubscription.
     * @param {CreatorSubscriptionUpsertArgs} args - Arguments to update or create a CreatorSubscription.
     * @example
     * // Update or create a CreatorSubscription
     * const creatorSubscription = await prisma.creatorSubscription.upsert({
     *   create: {
     *     // ... data to create a CreatorSubscription
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the CreatorSubscription we want to update
     *   }
     * })
     */
    upsert<T extends CreatorSubscriptionUpsertArgs>(args: SelectSubset<T, CreatorSubscriptionUpsertArgs<ExtArgs>>): Prisma__CreatorSubscriptionClient<$Result.GetResult<Prisma.$CreatorSubscriptionPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of CreatorSubscriptions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorSubscriptionCountArgs} args - Arguments to filter CreatorSubscriptions to count.
     * @example
     * // Count the number of CreatorSubscriptions
     * const count = await prisma.creatorSubscription.count({
     *   where: {
     *     // ... the filter for the CreatorSubscriptions we want to count
     *   }
     * })
    **/
    count<T extends CreatorSubscriptionCountArgs>(
      args?: Subset<T, CreatorSubscriptionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CreatorSubscriptionCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a CreatorSubscription.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorSubscriptionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends CreatorSubscriptionAggregateArgs>(args: Subset<T, CreatorSubscriptionAggregateArgs>): Prisma.PrismaPromise<GetCreatorSubscriptionAggregateType<T>>

    /**
     * Group by CreatorSubscription.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorSubscriptionGroupByArgs} args - Group by arguments.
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
      T extends CreatorSubscriptionGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CreatorSubscriptionGroupByArgs['orderBy'] }
        : { orderBy?: CreatorSubscriptionGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, CreatorSubscriptionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCreatorSubscriptionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the CreatorSubscription model
   */
  readonly fields: CreatorSubscriptionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for CreatorSubscription.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CreatorSubscriptionClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the CreatorSubscription model
   */
  interface CreatorSubscriptionFieldRefs {
    readonly id: FieldRef<"CreatorSubscription", 'String'>
    readonly subscriberId: FieldRef<"CreatorSubscription", 'String'>
    readonly creatorId: FieldRef<"CreatorSubscription", 'String'>
    readonly tier: FieldRef<"CreatorSubscription", 'String'>
    readonly testMode: FieldRef<"CreatorSubscription", 'Boolean'>
    readonly createdAt: FieldRef<"CreatorSubscription", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * CreatorSubscription findUnique
   */
  export type CreatorSubscriptionFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorSubscription
     */
    select?: CreatorSubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorSubscription
     */
    omit?: CreatorSubscriptionOmit<ExtArgs> | null
    /**
     * Filter, which CreatorSubscription to fetch.
     */
    where: CreatorSubscriptionWhereUniqueInput
  }

  /**
   * CreatorSubscription findUniqueOrThrow
   */
  export type CreatorSubscriptionFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorSubscription
     */
    select?: CreatorSubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorSubscription
     */
    omit?: CreatorSubscriptionOmit<ExtArgs> | null
    /**
     * Filter, which CreatorSubscription to fetch.
     */
    where: CreatorSubscriptionWhereUniqueInput
  }

  /**
   * CreatorSubscription findFirst
   */
  export type CreatorSubscriptionFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorSubscription
     */
    select?: CreatorSubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorSubscription
     */
    omit?: CreatorSubscriptionOmit<ExtArgs> | null
    /**
     * Filter, which CreatorSubscription to fetch.
     */
    where?: CreatorSubscriptionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorSubscriptions to fetch.
     */
    orderBy?: CreatorSubscriptionOrderByWithRelationInput | CreatorSubscriptionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CreatorSubscriptions.
     */
    cursor?: CreatorSubscriptionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorSubscriptions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorSubscriptions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CreatorSubscriptions.
     */
    distinct?: CreatorSubscriptionScalarFieldEnum | CreatorSubscriptionScalarFieldEnum[]
  }

  /**
   * CreatorSubscription findFirstOrThrow
   */
  export type CreatorSubscriptionFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorSubscription
     */
    select?: CreatorSubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorSubscription
     */
    omit?: CreatorSubscriptionOmit<ExtArgs> | null
    /**
     * Filter, which CreatorSubscription to fetch.
     */
    where?: CreatorSubscriptionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorSubscriptions to fetch.
     */
    orderBy?: CreatorSubscriptionOrderByWithRelationInput | CreatorSubscriptionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CreatorSubscriptions.
     */
    cursor?: CreatorSubscriptionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorSubscriptions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorSubscriptions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CreatorSubscriptions.
     */
    distinct?: CreatorSubscriptionScalarFieldEnum | CreatorSubscriptionScalarFieldEnum[]
  }

  /**
   * CreatorSubscription findMany
   */
  export type CreatorSubscriptionFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorSubscription
     */
    select?: CreatorSubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorSubscription
     */
    omit?: CreatorSubscriptionOmit<ExtArgs> | null
    /**
     * Filter, which CreatorSubscriptions to fetch.
     */
    where?: CreatorSubscriptionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorSubscriptions to fetch.
     */
    orderBy?: CreatorSubscriptionOrderByWithRelationInput | CreatorSubscriptionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing CreatorSubscriptions.
     */
    cursor?: CreatorSubscriptionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorSubscriptions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorSubscriptions.
     */
    skip?: number
    distinct?: CreatorSubscriptionScalarFieldEnum | CreatorSubscriptionScalarFieldEnum[]
  }

  /**
   * CreatorSubscription create
   */
  export type CreatorSubscriptionCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorSubscription
     */
    select?: CreatorSubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorSubscription
     */
    omit?: CreatorSubscriptionOmit<ExtArgs> | null
    /**
     * The data needed to create a CreatorSubscription.
     */
    data: XOR<CreatorSubscriptionCreateInput, CreatorSubscriptionUncheckedCreateInput>
  }

  /**
   * CreatorSubscription createMany
   */
  export type CreatorSubscriptionCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many CreatorSubscriptions.
     */
    data: CreatorSubscriptionCreateManyInput | CreatorSubscriptionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CreatorSubscription createManyAndReturn
   */
  export type CreatorSubscriptionCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorSubscription
     */
    select?: CreatorSubscriptionSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorSubscription
     */
    omit?: CreatorSubscriptionOmit<ExtArgs> | null
    /**
     * The data used to create many CreatorSubscriptions.
     */
    data: CreatorSubscriptionCreateManyInput | CreatorSubscriptionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CreatorSubscription update
   */
  export type CreatorSubscriptionUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorSubscription
     */
    select?: CreatorSubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorSubscription
     */
    omit?: CreatorSubscriptionOmit<ExtArgs> | null
    /**
     * The data needed to update a CreatorSubscription.
     */
    data: XOR<CreatorSubscriptionUpdateInput, CreatorSubscriptionUncheckedUpdateInput>
    /**
     * Choose, which CreatorSubscription to update.
     */
    where: CreatorSubscriptionWhereUniqueInput
  }

  /**
   * CreatorSubscription updateMany
   */
  export type CreatorSubscriptionUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update CreatorSubscriptions.
     */
    data: XOR<CreatorSubscriptionUpdateManyMutationInput, CreatorSubscriptionUncheckedUpdateManyInput>
    /**
     * Filter which CreatorSubscriptions to update
     */
    where?: CreatorSubscriptionWhereInput
    /**
     * Limit how many CreatorSubscriptions to update.
     */
    limit?: number
  }

  /**
   * CreatorSubscription updateManyAndReturn
   */
  export type CreatorSubscriptionUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorSubscription
     */
    select?: CreatorSubscriptionSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorSubscription
     */
    omit?: CreatorSubscriptionOmit<ExtArgs> | null
    /**
     * The data used to update CreatorSubscriptions.
     */
    data: XOR<CreatorSubscriptionUpdateManyMutationInput, CreatorSubscriptionUncheckedUpdateManyInput>
    /**
     * Filter which CreatorSubscriptions to update
     */
    where?: CreatorSubscriptionWhereInput
    /**
     * Limit how many CreatorSubscriptions to update.
     */
    limit?: number
  }

  /**
   * CreatorSubscription upsert
   */
  export type CreatorSubscriptionUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorSubscription
     */
    select?: CreatorSubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorSubscription
     */
    omit?: CreatorSubscriptionOmit<ExtArgs> | null
    /**
     * The filter to search for the CreatorSubscription to update in case it exists.
     */
    where: CreatorSubscriptionWhereUniqueInput
    /**
     * In case the CreatorSubscription found by the `where` argument doesn't exist, create a new CreatorSubscription with this data.
     */
    create: XOR<CreatorSubscriptionCreateInput, CreatorSubscriptionUncheckedCreateInput>
    /**
     * In case the CreatorSubscription was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CreatorSubscriptionUpdateInput, CreatorSubscriptionUncheckedUpdateInput>
  }

  /**
   * CreatorSubscription delete
   */
  export type CreatorSubscriptionDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorSubscription
     */
    select?: CreatorSubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorSubscription
     */
    omit?: CreatorSubscriptionOmit<ExtArgs> | null
    /**
     * Filter which CreatorSubscription to delete.
     */
    where: CreatorSubscriptionWhereUniqueInput
  }

  /**
   * CreatorSubscription deleteMany
   */
  export type CreatorSubscriptionDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CreatorSubscriptions to delete
     */
    where?: CreatorSubscriptionWhereInput
    /**
     * Limit how many CreatorSubscriptions to delete.
     */
    limit?: number
  }

  /**
   * CreatorSubscription without action
   */
  export type CreatorSubscriptionDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorSubscription
     */
    select?: CreatorSubscriptionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorSubscription
     */
    omit?: CreatorSubscriptionOmit<ExtArgs> | null
  }


  /**
   * Model CreatorTip
   */

  export type AggregateCreatorTip = {
    _count: CreatorTipCountAggregateOutputType | null
    _avg: CreatorTipAvgAggregateOutputType | null
    _sum: CreatorTipSumAggregateOutputType | null
    _min: CreatorTipMinAggregateOutputType | null
    _max: CreatorTipMaxAggregateOutputType | null
  }

  export type CreatorTipAvgAggregateOutputType = {
    amountCents: number | null
  }

  export type CreatorTipSumAggregateOutputType = {
    amountCents: number | null
  }

  export type CreatorTipMinAggregateOutputType = {
    id: string | null
    senderId: string | null
    creatorId: string | null
    amountCents: number | null
    currency: string | null
    note: string | null
    testMode: boolean | null
    createdAt: Date | null
  }

  export type CreatorTipMaxAggregateOutputType = {
    id: string | null
    senderId: string | null
    creatorId: string | null
    amountCents: number | null
    currency: string | null
    note: string | null
    testMode: boolean | null
    createdAt: Date | null
  }

  export type CreatorTipCountAggregateOutputType = {
    id: number
    senderId: number
    creatorId: number
    amountCents: number
    currency: number
    note: number
    testMode: number
    createdAt: number
    _all: number
  }


  export type CreatorTipAvgAggregateInputType = {
    amountCents?: true
  }

  export type CreatorTipSumAggregateInputType = {
    amountCents?: true
  }

  export type CreatorTipMinAggregateInputType = {
    id?: true
    senderId?: true
    creatorId?: true
    amountCents?: true
    currency?: true
    note?: true
    testMode?: true
    createdAt?: true
  }

  export type CreatorTipMaxAggregateInputType = {
    id?: true
    senderId?: true
    creatorId?: true
    amountCents?: true
    currency?: true
    note?: true
    testMode?: true
    createdAt?: true
  }

  export type CreatorTipCountAggregateInputType = {
    id?: true
    senderId?: true
    creatorId?: true
    amountCents?: true
    currency?: true
    note?: true
    testMode?: true
    createdAt?: true
    _all?: true
  }

  export type CreatorTipAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CreatorTip to aggregate.
     */
    where?: CreatorTipWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorTips to fetch.
     */
    orderBy?: CreatorTipOrderByWithRelationInput | CreatorTipOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CreatorTipWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorTips from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorTips.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned CreatorTips
    **/
    _count?: true | CreatorTipCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: CreatorTipAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: CreatorTipSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CreatorTipMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CreatorTipMaxAggregateInputType
  }

  export type GetCreatorTipAggregateType<T extends CreatorTipAggregateArgs> = {
        [P in keyof T & keyof AggregateCreatorTip]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCreatorTip[P]>
      : GetScalarType<T[P], AggregateCreatorTip[P]>
  }




  export type CreatorTipGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CreatorTipWhereInput
    orderBy?: CreatorTipOrderByWithAggregationInput | CreatorTipOrderByWithAggregationInput[]
    by: CreatorTipScalarFieldEnum[] | CreatorTipScalarFieldEnum
    having?: CreatorTipScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CreatorTipCountAggregateInputType | true
    _avg?: CreatorTipAvgAggregateInputType
    _sum?: CreatorTipSumAggregateInputType
    _min?: CreatorTipMinAggregateInputType
    _max?: CreatorTipMaxAggregateInputType
  }

  export type CreatorTipGroupByOutputType = {
    id: string
    senderId: string
    creatorId: string
    amountCents: number
    currency: string
    note: string | null
    testMode: boolean
    createdAt: Date
    _count: CreatorTipCountAggregateOutputType | null
    _avg: CreatorTipAvgAggregateOutputType | null
    _sum: CreatorTipSumAggregateOutputType | null
    _min: CreatorTipMinAggregateOutputType | null
    _max: CreatorTipMaxAggregateOutputType | null
  }

  type GetCreatorTipGroupByPayload<T extends CreatorTipGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CreatorTipGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CreatorTipGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CreatorTipGroupByOutputType[P]>
            : GetScalarType<T[P], CreatorTipGroupByOutputType[P]>
        }
      >
    >


  export type CreatorTipSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    senderId?: boolean
    creatorId?: boolean
    amountCents?: boolean
    currency?: boolean
    note?: boolean
    testMode?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["creatorTip"]>

  export type CreatorTipSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    senderId?: boolean
    creatorId?: boolean
    amountCents?: boolean
    currency?: boolean
    note?: boolean
    testMode?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["creatorTip"]>

  export type CreatorTipSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    senderId?: boolean
    creatorId?: boolean
    amountCents?: boolean
    currency?: boolean
    note?: boolean
    testMode?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["creatorTip"]>

  export type CreatorTipSelectScalar = {
    id?: boolean
    senderId?: boolean
    creatorId?: boolean
    amountCents?: boolean
    currency?: boolean
    note?: boolean
    testMode?: boolean
    createdAt?: boolean
  }

  export type CreatorTipOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "senderId" | "creatorId" | "amountCents" | "currency" | "note" | "testMode" | "createdAt", ExtArgs["result"]["creatorTip"]>

  export type $CreatorTipPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "CreatorTip"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      senderId: string
      creatorId: string
      amountCents: number
      currency: string
      note: string | null
      testMode: boolean
      createdAt: Date
    }, ExtArgs["result"]["creatorTip"]>
    composites: {}
  }

  type CreatorTipGetPayload<S extends boolean | null | undefined | CreatorTipDefaultArgs> = $Result.GetResult<Prisma.$CreatorTipPayload, S>

  type CreatorTipCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CreatorTipFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CreatorTipCountAggregateInputType | true
    }

  export interface CreatorTipDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['CreatorTip'], meta: { name: 'CreatorTip' } }
    /**
     * Find zero or one CreatorTip that matches the filter.
     * @param {CreatorTipFindUniqueArgs} args - Arguments to find a CreatorTip
     * @example
     * // Get one CreatorTip
     * const creatorTip = await prisma.creatorTip.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CreatorTipFindUniqueArgs>(args: SelectSubset<T, CreatorTipFindUniqueArgs<ExtArgs>>): Prisma__CreatorTipClient<$Result.GetResult<Prisma.$CreatorTipPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one CreatorTip that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CreatorTipFindUniqueOrThrowArgs} args - Arguments to find a CreatorTip
     * @example
     * // Get one CreatorTip
     * const creatorTip = await prisma.creatorTip.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CreatorTipFindUniqueOrThrowArgs>(args: SelectSubset<T, CreatorTipFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CreatorTipClient<$Result.GetResult<Prisma.$CreatorTipPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CreatorTip that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorTipFindFirstArgs} args - Arguments to find a CreatorTip
     * @example
     * // Get one CreatorTip
     * const creatorTip = await prisma.creatorTip.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CreatorTipFindFirstArgs>(args?: SelectSubset<T, CreatorTipFindFirstArgs<ExtArgs>>): Prisma__CreatorTipClient<$Result.GetResult<Prisma.$CreatorTipPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CreatorTip that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorTipFindFirstOrThrowArgs} args - Arguments to find a CreatorTip
     * @example
     * // Get one CreatorTip
     * const creatorTip = await prisma.creatorTip.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CreatorTipFindFirstOrThrowArgs>(args?: SelectSubset<T, CreatorTipFindFirstOrThrowArgs<ExtArgs>>): Prisma__CreatorTipClient<$Result.GetResult<Prisma.$CreatorTipPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more CreatorTips that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorTipFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all CreatorTips
     * const creatorTips = await prisma.creatorTip.findMany()
     * 
     * // Get first 10 CreatorTips
     * const creatorTips = await prisma.creatorTip.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const creatorTipWithIdOnly = await prisma.creatorTip.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends CreatorTipFindManyArgs>(args?: SelectSubset<T, CreatorTipFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorTipPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a CreatorTip.
     * @param {CreatorTipCreateArgs} args - Arguments to create a CreatorTip.
     * @example
     * // Create one CreatorTip
     * const CreatorTip = await prisma.creatorTip.create({
     *   data: {
     *     // ... data to create a CreatorTip
     *   }
     * })
     * 
     */
    create<T extends CreatorTipCreateArgs>(args: SelectSubset<T, CreatorTipCreateArgs<ExtArgs>>): Prisma__CreatorTipClient<$Result.GetResult<Prisma.$CreatorTipPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many CreatorTips.
     * @param {CreatorTipCreateManyArgs} args - Arguments to create many CreatorTips.
     * @example
     * // Create many CreatorTips
     * const creatorTip = await prisma.creatorTip.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CreatorTipCreateManyArgs>(args?: SelectSubset<T, CreatorTipCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many CreatorTips and returns the data saved in the database.
     * @param {CreatorTipCreateManyAndReturnArgs} args - Arguments to create many CreatorTips.
     * @example
     * // Create many CreatorTips
     * const creatorTip = await prisma.creatorTip.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many CreatorTips and only return the `id`
     * const creatorTipWithIdOnly = await prisma.creatorTip.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends CreatorTipCreateManyAndReturnArgs>(args?: SelectSubset<T, CreatorTipCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorTipPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a CreatorTip.
     * @param {CreatorTipDeleteArgs} args - Arguments to delete one CreatorTip.
     * @example
     * // Delete one CreatorTip
     * const CreatorTip = await prisma.creatorTip.delete({
     *   where: {
     *     // ... filter to delete one CreatorTip
     *   }
     * })
     * 
     */
    delete<T extends CreatorTipDeleteArgs>(args: SelectSubset<T, CreatorTipDeleteArgs<ExtArgs>>): Prisma__CreatorTipClient<$Result.GetResult<Prisma.$CreatorTipPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one CreatorTip.
     * @param {CreatorTipUpdateArgs} args - Arguments to update one CreatorTip.
     * @example
     * // Update one CreatorTip
     * const creatorTip = await prisma.creatorTip.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CreatorTipUpdateArgs>(args: SelectSubset<T, CreatorTipUpdateArgs<ExtArgs>>): Prisma__CreatorTipClient<$Result.GetResult<Prisma.$CreatorTipPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more CreatorTips.
     * @param {CreatorTipDeleteManyArgs} args - Arguments to filter CreatorTips to delete.
     * @example
     * // Delete a few CreatorTips
     * const { count } = await prisma.creatorTip.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CreatorTipDeleteManyArgs>(args?: SelectSubset<T, CreatorTipDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CreatorTips.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorTipUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many CreatorTips
     * const creatorTip = await prisma.creatorTip.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CreatorTipUpdateManyArgs>(args: SelectSubset<T, CreatorTipUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CreatorTips and returns the data updated in the database.
     * @param {CreatorTipUpdateManyAndReturnArgs} args - Arguments to update many CreatorTips.
     * @example
     * // Update many CreatorTips
     * const creatorTip = await prisma.creatorTip.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more CreatorTips and only return the `id`
     * const creatorTipWithIdOnly = await prisma.creatorTip.updateManyAndReturn({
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
    updateManyAndReturn<T extends CreatorTipUpdateManyAndReturnArgs>(args: SelectSubset<T, CreatorTipUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorTipPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one CreatorTip.
     * @param {CreatorTipUpsertArgs} args - Arguments to update or create a CreatorTip.
     * @example
     * // Update or create a CreatorTip
     * const creatorTip = await prisma.creatorTip.upsert({
     *   create: {
     *     // ... data to create a CreatorTip
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the CreatorTip we want to update
     *   }
     * })
     */
    upsert<T extends CreatorTipUpsertArgs>(args: SelectSubset<T, CreatorTipUpsertArgs<ExtArgs>>): Prisma__CreatorTipClient<$Result.GetResult<Prisma.$CreatorTipPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of CreatorTips.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorTipCountArgs} args - Arguments to filter CreatorTips to count.
     * @example
     * // Count the number of CreatorTips
     * const count = await prisma.creatorTip.count({
     *   where: {
     *     // ... the filter for the CreatorTips we want to count
     *   }
     * })
    **/
    count<T extends CreatorTipCountArgs>(
      args?: Subset<T, CreatorTipCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CreatorTipCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a CreatorTip.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorTipAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends CreatorTipAggregateArgs>(args: Subset<T, CreatorTipAggregateArgs>): Prisma.PrismaPromise<GetCreatorTipAggregateType<T>>

    /**
     * Group by CreatorTip.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorTipGroupByArgs} args - Group by arguments.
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
      T extends CreatorTipGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CreatorTipGroupByArgs['orderBy'] }
        : { orderBy?: CreatorTipGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, CreatorTipGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCreatorTipGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the CreatorTip model
   */
  readonly fields: CreatorTipFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for CreatorTip.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CreatorTipClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the CreatorTip model
   */
  interface CreatorTipFieldRefs {
    readonly id: FieldRef<"CreatorTip", 'String'>
    readonly senderId: FieldRef<"CreatorTip", 'String'>
    readonly creatorId: FieldRef<"CreatorTip", 'String'>
    readonly amountCents: FieldRef<"CreatorTip", 'Int'>
    readonly currency: FieldRef<"CreatorTip", 'String'>
    readonly note: FieldRef<"CreatorTip", 'String'>
    readonly testMode: FieldRef<"CreatorTip", 'Boolean'>
    readonly createdAt: FieldRef<"CreatorTip", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * CreatorTip findUnique
   */
  export type CreatorTipFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorTip
     */
    select?: CreatorTipSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorTip
     */
    omit?: CreatorTipOmit<ExtArgs> | null
    /**
     * Filter, which CreatorTip to fetch.
     */
    where: CreatorTipWhereUniqueInput
  }

  /**
   * CreatorTip findUniqueOrThrow
   */
  export type CreatorTipFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorTip
     */
    select?: CreatorTipSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorTip
     */
    omit?: CreatorTipOmit<ExtArgs> | null
    /**
     * Filter, which CreatorTip to fetch.
     */
    where: CreatorTipWhereUniqueInput
  }

  /**
   * CreatorTip findFirst
   */
  export type CreatorTipFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorTip
     */
    select?: CreatorTipSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorTip
     */
    omit?: CreatorTipOmit<ExtArgs> | null
    /**
     * Filter, which CreatorTip to fetch.
     */
    where?: CreatorTipWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorTips to fetch.
     */
    orderBy?: CreatorTipOrderByWithRelationInput | CreatorTipOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CreatorTips.
     */
    cursor?: CreatorTipWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorTips from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorTips.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CreatorTips.
     */
    distinct?: CreatorTipScalarFieldEnum | CreatorTipScalarFieldEnum[]
  }

  /**
   * CreatorTip findFirstOrThrow
   */
  export type CreatorTipFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorTip
     */
    select?: CreatorTipSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorTip
     */
    omit?: CreatorTipOmit<ExtArgs> | null
    /**
     * Filter, which CreatorTip to fetch.
     */
    where?: CreatorTipWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorTips to fetch.
     */
    orderBy?: CreatorTipOrderByWithRelationInput | CreatorTipOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CreatorTips.
     */
    cursor?: CreatorTipWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorTips from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorTips.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CreatorTips.
     */
    distinct?: CreatorTipScalarFieldEnum | CreatorTipScalarFieldEnum[]
  }

  /**
   * CreatorTip findMany
   */
  export type CreatorTipFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorTip
     */
    select?: CreatorTipSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorTip
     */
    omit?: CreatorTipOmit<ExtArgs> | null
    /**
     * Filter, which CreatorTips to fetch.
     */
    where?: CreatorTipWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorTips to fetch.
     */
    orderBy?: CreatorTipOrderByWithRelationInput | CreatorTipOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing CreatorTips.
     */
    cursor?: CreatorTipWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorTips from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorTips.
     */
    skip?: number
    distinct?: CreatorTipScalarFieldEnum | CreatorTipScalarFieldEnum[]
  }

  /**
   * CreatorTip create
   */
  export type CreatorTipCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorTip
     */
    select?: CreatorTipSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorTip
     */
    omit?: CreatorTipOmit<ExtArgs> | null
    /**
     * The data needed to create a CreatorTip.
     */
    data: XOR<CreatorTipCreateInput, CreatorTipUncheckedCreateInput>
  }

  /**
   * CreatorTip createMany
   */
  export type CreatorTipCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many CreatorTips.
     */
    data: CreatorTipCreateManyInput | CreatorTipCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CreatorTip createManyAndReturn
   */
  export type CreatorTipCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorTip
     */
    select?: CreatorTipSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorTip
     */
    omit?: CreatorTipOmit<ExtArgs> | null
    /**
     * The data used to create many CreatorTips.
     */
    data: CreatorTipCreateManyInput | CreatorTipCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CreatorTip update
   */
  export type CreatorTipUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorTip
     */
    select?: CreatorTipSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorTip
     */
    omit?: CreatorTipOmit<ExtArgs> | null
    /**
     * The data needed to update a CreatorTip.
     */
    data: XOR<CreatorTipUpdateInput, CreatorTipUncheckedUpdateInput>
    /**
     * Choose, which CreatorTip to update.
     */
    where: CreatorTipWhereUniqueInput
  }

  /**
   * CreatorTip updateMany
   */
  export type CreatorTipUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update CreatorTips.
     */
    data: XOR<CreatorTipUpdateManyMutationInput, CreatorTipUncheckedUpdateManyInput>
    /**
     * Filter which CreatorTips to update
     */
    where?: CreatorTipWhereInput
    /**
     * Limit how many CreatorTips to update.
     */
    limit?: number
  }

  /**
   * CreatorTip updateManyAndReturn
   */
  export type CreatorTipUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorTip
     */
    select?: CreatorTipSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorTip
     */
    omit?: CreatorTipOmit<ExtArgs> | null
    /**
     * The data used to update CreatorTips.
     */
    data: XOR<CreatorTipUpdateManyMutationInput, CreatorTipUncheckedUpdateManyInput>
    /**
     * Filter which CreatorTips to update
     */
    where?: CreatorTipWhereInput
    /**
     * Limit how many CreatorTips to update.
     */
    limit?: number
  }

  /**
   * CreatorTip upsert
   */
  export type CreatorTipUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorTip
     */
    select?: CreatorTipSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorTip
     */
    omit?: CreatorTipOmit<ExtArgs> | null
    /**
     * The filter to search for the CreatorTip to update in case it exists.
     */
    where: CreatorTipWhereUniqueInput
    /**
     * In case the CreatorTip found by the `where` argument doesn't exist, create a new CreatorTip with this data.
     */
    create: XOR<CreatorTipCreateInput, CreatorTipUncheckedCreateInput>
    /**
     * In case the CreatorTip was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CreatorTipUpdateInput, CreatorTipUncheckedUpdateInput>
  }

  /**
   * CreatorTip delete
   */
  export type CreatorTipDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorTip
     */
    select?: CreatorTipSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorTip
     */
    omit?: CreatorTipOmit<ExtArgs> | null
    /**
     * Filter which CreatorTip to delete.
     */
    where: CreatorTipWhereUniqueInput
  }

  /**
   * CreatorTip deleteMany
   */
  export type CreatorTipDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CreatorTips to delete
     */
    where?: CreatorTipWhereInput
    /**
     * Limit how many CreatorTips to delete.
     */
    limit?: number
  }

  /**
   * CreatorTip without action
   */
  export type CreatorTipDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorTip
     */
    select?: CreatorTipSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorTip
     */
    omit?: CreatorTipOmit<ExtArgs> | null
  }


  /**
   * Model CreatorOperation
   */

  export type AggregateCreatorOperation = {
    _count: CreatorOperationCountAggregateOutputType | null
    _min: CreatorOperationMinAggregateOutputType | null
    _max: CreatorOperationMaxAggregateOutputType | null
  }

  export type CreatorOperationMinAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    resourceId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type CreatorOperationMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    resourceId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type CreatorOperationCountAggregateOutputType = {
    id: number
    userId: number
    idempotencyKey: number
    resourceId: number
    action: number
    createdAt: number
    _all: number
  }


  export type CreatorOperationMinAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    resourceId?: true
    action?: true
    createdAt?: true
  }

  export type CreatorOperationMaxAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    resourceId?: true
    action?: true
    createdAt?: true
  }

  export type CreatorOperationCountAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    resourceId?: true
    action?: true
    createdAt?: true
    _all?: true
  }

  export type CreatorOperationAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CreatorOperation to aggregate.
     */
    where?: CreatorOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorOperations to fetch.
     */
    orderBy?: CreatorOperationOrderByWithRelationInput | CreatorOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CreatorOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned CreatorOperations
    **/
    _count?: true | CreatorOperationCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CreatorOperationMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CreatorOperationMaxAggregateInputType
  }

  export type GetCreatorOperationAggregateType<T extends CreatorOperationAggregateArgs> = {
        [P in keyof T & keyof AggregateCreatorOperation]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCreatorOperation[P]>
      : GetScalarType<T[P], AggregateCreatorOperation[P]>
  }




  export type CreatorOperationGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CreatorOperationWhereInput
    orderBy?: CreatorOperationOrderByWithAggregationInput | CreatorOperationOrderByWithAggregationInput[]
    by: CreatorOperationScalarFieldEnum[] | CreatorOperationScalarFieldEnum
    having?: CreatorOperationScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CreatorOperationCountAggregateInputType | true
    _min?: CreatorOperationMinAggregateInputType
    _max?: CreatorOperationMaxAggregateInputType
  }

  export type CreatorOperationGroupByOutputType = {
    id: string
    userId: string
    idempotencyKey: string
    resourceId: string
    action: string
    createdAt: Date
    _count: CreatorOperationCountAggregateOutputType | null
    _min: CreatorOperationMinAggregateOutputType | null
    _max: CreatorOperationMaxAggregateOutputType | null
  }

  type GetCreatorOperationGroupByPayload<T extends CreatorOperationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CreatorOperationGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CreatorOperationGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CreatorOperationGroupByOutputType[P]>
            : GetScalarType<T[P], CreatorOperationGroupByOutputType[P]>
        }
      >
    >


  export type CreatorOperationSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    resourceId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["creatorOperation"]>

  export type CreatorOperationSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    resourceId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["creatorOperation"]>

  export type CreatorOperationSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    resourceId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["creatorOperation"]>

  export type CreatorOperationSelectScalar = {
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    resourceId?: boolean
    action?: boolean
    createdAt?: boolean
  }

  export type CreatorOperationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "idempotencyKey" | "resourceId" | "action" | "createdAt", ExtArgs["result"]["creatorOperation"]>

  export type $CreatorOperationPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "CreatorOperation"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      idempotencyKey: string
      resourceId: string
      action: string
      createdAt: Date
    }, ExtArgs["result"]["creatorOperation"]>
    composites: {}
  }

  type CreatorOperationGetPayload<S extends boolean | null | undefined | CreatorOperationDefaultArgs> = $Result.GetResult<Prisma.$CreatorOperationPayload, S>

  type CreatorOperationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CreatorOperationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CreatorOperationCountAggregateInputType | true
    }

  export interface CreatorOperationDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['CreatorOperation'], meta: { name: 'CreatorOperation' } }
    /**
     * Find zero or one CreatorOperation that matches the filter.
     * @param {CreatorOperationFindUniqueArgs} args - Arguments to find a CreatorOperation
     * @example
     * // Get one CreatorOperation
     * const creatorOperation = await prisma.creatorOperation.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CreatorOperationFindUniqueArgs>(args: SelectSubset<T, CreatorOperationFindUniqueArgs<ExtArgs>>): Prisma__CreatorOperationClient<$Result.GetResult<Prisma.$CreatorOperationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one CreatorOperation that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CreatorOperationFindUniqueOrThrowArgs} args - Arguments to find a CreatorOperation
     * @example
     * // Get one CreatorOperation
     * const creatorOperation = await prisma.creatorOperation.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CreatorOperationFindUniqueOrThrowArgs>(args: SelectSubset<T, CreatorOperationFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CreatorOperationClient<$Result.GetResult<Prisma.$CreatorOperationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CreatorOperation that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorOperationFindFirstArgs} args - Arguments to find a CreatorOperation
     * @example
     * // Get one CreatorOperation
     * const creatorOperation = await prisma.creatorOperation.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CreatorOperationFindFirstArgs>(args?: SelectSubset<T, CreatorOperationFindFirstArgs<ExtArgs>>): Prisma__CreatorOperationClient<$Result.GetResult<Prisma.$CreatorOperationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CreatorOperation that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorOperationFindFirstOrThrowArgs} args - Arguments to find a CreatorOperation
     * @example
     * // Get one CreatorOperation
     * const creatorOperation = await prisma.creatorOperation.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CreatorOperationFindFirstOrThrowArgs>(args?: SelectSubset<T, CreatorOperationFindFirstOrThrowArgs<ExtArgs>>): Prisma__CreatorOperationClient<$Result.GetResult<Prisma.$CreatorOperationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more CreatorOperations that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorOperationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all CreatorOperations
     * const creatorOperations = await prisma.creatorOperation.findMany()
     * 
     * // Get first 10 CreatorOperations
     * const creatorOperations = await prisma.creatorOperation.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const creatorOperationWithIdOnly = await prisma.creatorOperation.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends CreatorOperationFindManyArgs>(args?: SelectSubset<T, CreatorOperationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorOperationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a CreatorOperation.
     * @param {CreatorOperationCreateArgs} args - Arguments to create a CreatorOperation.
     * @example
     * // Create one CreatorOperation
     * const CreatorOperation = await prisma.creatorOperation.create({
     *   data: {
     *     // ... data to create a CreatorOperation
     *   }
     * })
     * 
     */
    create<T extends CreatorOperationCreateArgs>(args: SelectSubset<T, CreatorOperationCreateArgs<ExtArgs>>): Prisma__CreatorOperationClient<$Result.GetResult<Prisma.$CreatorOperationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many CreatorOperations.
     * @param {CreatorOperationCreateManyArgs} args - Arguments to create many CreatorOperations.
     * @example
     * // Create many CreatorOperations
     * const creatorOperation = await prisma.creatorOperation.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CreatorOperationCreateManyArgs>(args?: SelectSubset<T, CreatorOperationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many CreatorOperations and returns the data saved in the database.
     * @param {CreatorOperationCreateManyAndReturnArgs} args - Arguments to create many CreatorOperations.
     * @example
     * // Create many CreatorOperations
     * const creatorOperation = await prisma.creatorOperation.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many CreatorOperations and only return the `id`
     * const creatorOperationWithIdOnly = await prisma.creatorOperation.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends CreatorOperationCreateManyAndReturnArgs>(args?: SelectSubset<T, CreatorOperationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorOperationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a CreatorOperation.
     * @param {CreatorOperationDeleteArgs} args - Arguments to delete one CreatorOperation.
     * @example
     * // Delete one CreatorOperation
     * const CreatorOperation = await prisma.creatorOperation.delete({
     *   where: {
     *     // ... filter to delete one CreatorOperation
     *   }
     * })
     * 
     */
    delete<T extends CreatorOperationDeleteArgs>(args: SelectSubset<T, CreatorOperationDeleteArgs<ExtArgs>>): Prisma__CreatorOperationClient<$Result.GetResult<Prisma.$CreatorOperationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one CreatorOperation.
     * @param {CreatorOperationUpdateArgs} args - Arguments to update one CreatorOperation.
     * @example
     * // Update one CreatorOperation
     * const creatorOperation = await prisma.creatorOperation.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CreatorOperationUpdateArgs>(args: SelectSubset<T, CreatorOperationUpdateArgs<ExtArgs>>): Prisma__CreatorOperationClient<$Result.GetResult<Prisma.$CreatorOperationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more CreatorOperations.
     * @param {CreatorOperationDeleteManyArgs} args - Arguments to filter CreatorOperations to delete.
     * @example
     * // Delete a few CreatorOperations
     * const { count } = await prisma.creatorOperation.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CreatorOperationDeleteManyArgs>(args?: SelectSubset<T, CreatorOperationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CreatorOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorOperationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many CreatorOperations
     * const creatorOperation = await prisma.creatorOperation.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CreatorOperationUpdateManyArgs>(args: SelectSubset<T, CreatorOperationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CreatorOperations and returns the data updated in the database.
     * @param {CreatorOperationUpdateManyAndReturnArgs} args - Arguments to update many CreatorOperations.
     * @example
     * // Update many CreatorOperations
     * const creatorOperation = await prisma.creatorOperation.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more CreatorOperations and only return the `id`
     * const creatorOperationWithIdOnly = await prisma.creatorOperation.updateManyAndReturn({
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
    updateManyAndReturn<T extends CreatorOperationUpdateManyAndReturnArgs>(args: SelectSubset<T, CreatorOperationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorOperationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one CreatorOperation.
     * @param {CreatorOperationUpsertArgs} args - Arguments to update or create a CreatorOperation.
     * @example
     * // Update or create a CreatorOperation
     * const creatorOperation = await prisma.creatorOperation.upsert({
     *   create: {
     *     // ... data to create a CreatorOperation
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the CreatorOperation we want to update
     *   }
     * })
     */
    upsert<T extends CreatorOperationUpsertArgs>(args: SelectSubset<T, CreatorOperationUpsertArgs<ExtArgs>>): Prisma__CreatorOperationClient<$Result.GetResult<Prisma.$CreatorOperationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of CreatorOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorOperationCountArgs} args - Arguments to filter CreatorOperations to count.
     * @example
     * // Count the number of CreatorOperations
     * const count = await prisma.creatorOperation.count({
     *   where: {
     *     // ... the filter for the CreatorOperations we want to count
     *   }
     * })
    **/
    count<T extends CreatorOperationCountArgs>(
      args?: Subset<T, CreatorOperationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CreatorOperationCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a CreatorOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorOperationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends CreatorOperationAggregateArgs>(args: Subset<T, CreatorOperationAggregateArgs>): Prisma.PrismaPromise<GetCreatorOperationAggregateType<T>>

    /**
     * Group by CreatorOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorOperationGroupByArgs} args - Group by arguments.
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
      T extends CreatorOperationGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CreatorOperationGroupByArgs['orderBy'] }
        : { orderBy?: CreatorOperationGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, CreatorOperationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCreatorOperationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the CreatorOperation model
   */
  readonly fields: CreatorOperationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for CreatorOperation.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CreatorOperationClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the CreatorOperation model
   */
  interface CreatorOperationFieldRefs {
    readonly id: FieldRef<"CreatorOperation", 'String'>
    readonly userId: FieldRef<"CreatorOperation", 'String'>
    readonly idempotencyKey: FieldRef<"CreatorOperation", 'String'>
    readonly resourceId: FieldRef<"CreatorOperation", 'String'>
    readonly action: FieldRef<"CreatorOperation", 'String'>
    readonly createdAt: FieldRef<"CreatorOperation", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * CreatorOperation findUnique
   */
  export type CreatorOperationFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorOperation
     */
    select?: CreatorOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorOperation
     */
    omit?: CreatorOperationOmit<ExtArgs> | null
    /**
     * Filter, which CreatorOperation to fetch.
     */
    where: CreatorOperationWhereUniqueInput
  }

  /**
   * CreatorOperation findUniqueOrThrow
   */
  export type CreatorOperationFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorOperation
     */
    select?: CreatorOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorOperation
     */
    omit?: CreatorOperationOmit<ExtArgs> | null
    /**
     * Filter, which CreatorOperation to fetch.
     */
    where: CreatorOperationWhereUniqueInput
  }

  /**
   * CreatorOperation findFirst
   */
  export type CreatorOperationFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorOperation
     */
    select?: CreatorOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorOperation
     */
    omit?: CreatorOperationOmit<ExtArgs> | null
    /**
     * Filter, which CreatorOperation to fetch.
     */
    where?: CreatorOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorOperations to fetch.
     */
    orderBy?: CreatorOperationOrderByWithRelationInput | CreatorOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CreatorOperations.
     */
    cursor?: CreatorOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CreatorOperations.
     */
    distinct?: CreatorOperationScalarFieldEnum | CreatorOperationScalarFieldEnum[]
  }

  /**
   * CreatorOperation findFirstOrThrow
   */
  export type CreatorOperationFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorOperation
     */
    select?: CreatorOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorOperation
     */
    omit?: CreatorOperationOmit<ExtArgs> | null
    /**
     * Filter, which CreatorOperation to fetch.
     */
    where?: CreatorOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorOperations to fetch.
     */
    orderBy?: CreatorOperationOrderByWithRelationInput | CreatorOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CreatorOperations.
     */
    cursor?: CreatorOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CreatorOperations.
     */
    distinct?: CreatorOperationScalarFieldEnum | CreatorOperationScalarFieldEnum[]
  }

  /**
   * CreatorOperation findMany
   */
  export type CreatorOperationFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorOperation
     */
    select?: CreatorOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorOperation
     */
    omit?: CreatorOperationOmit<ExtArgs> | null
    /**
     * Filter, which CreatorOperations to fetch.
     */
    where?: CreatorOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorOperations to fetch.
     */
    orderBy?: CreatorOperationOrderByWithRelationInput | CreatorOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing CreatorOperations.
     */
    cursor?: CreatorOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorOperations.
     */
    skip?: number
    distinct?: CreatorOperationScalarFieldEnum | CreatorOperationScalarFieldEnum[]
  }

  /**
   * CreatorOperation create
   */
  export type CreatorOperationCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorOperation
     */
    select?: CreatorOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorOperation
     */
    omit?: CreatorOperationOmit<ExtArgs> | null
    /**
     * The data needed to create a CreatorOperation.
     */
    data: XOR<CreatorOperationCreateInput, CreatorOperationUncheckedCreateInput>
  }

  /**
   * CreatorOperation createMany
   */
  export type CreatorOperationCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many CreatorOperations.
     */
    data: CreatorOperationCreateManyInput | CreatorOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CreatorOperation createManyAndReturn
   */
  export type CreatorOperationCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorOperation
     */
    select?: CreatorOperationSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorOperation
     */
    omit?: CreatorOperationOmit<ExtArgs> | null
    /**
     * The data used to create many CreatorOperations.
     */
    data: CreatorOperationCreateManyInput | CreatorOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CreatorOperation update
   */
  export type CreatorOperationUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorOperation
     */
    select?: CreatorOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorOperation
     */
    omit?: CreatorOperationOmit<ExtArgs> | null
    /**
     * The data needed to update a CreatorOperation.
     */
    data: XOR<CreatorOperationUpdateInput, CreatorOperationUncheckedUpdateInput>
    /**
     * Choose, which CreatorOperation to update.
     */
    where: CreatorOperationWhereUniqueInput
  }

  /**
   * CreatorOperation updateMany
   */
  export type CreatorOperationUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update CreatorOperations.
     */
    data: XOR<CreatorOperationUpdateManyMutationInput, CreatorOperationUncheckedUpdateManyInput>
    /**
     * Filter which CreatorOperations to update
     */
    where?: CreatorOperationWhereInput
    /**
     * Limit how many CreatorOperations to update.
     */
    limit?: number
  }

  /**
   * CreatorOperation updateManyAndReturn
   */
  export type CreatorOperationUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorOperation
     */
    select?: CreatorOperationSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorOperation
     */
    omit?: CreatorOperationOmit<ExtArgs> | null
    /**
     * The data used to update CreatorOperations.
     */
    data: XOR<CreatorOperationUpdateManyMutationInput, CreatorOperationUncheckedUpdateManyInput>
    /**
     * Filter which CreatorOperations to update
     */
    where?: CreatorOperationWhereInput
    /**
     * Limit how many CreatorOperations to update.
     */
    limit?: number
  }

  /**
   * CreatorOperation upsert
   */
  export type CreatorOperationUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorOperation
     */
    select?: CreatorOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorOperation
     */
    omit?: CreatorOperationOmit<ExtArgs> | null
    /**
     * The filter to search for the CreatorOperation to update in case it exists.
     */
    where: CreatorOperationWhereUniqueInput
    /**
     * In case the CreatorOperation found by the `where` argument doesn't exist, create a new CreatorOperation with this data.
     */
    create: XOR<CreatorOperationCreateInput, CreatorOperationUncheckedCreateInput>
    /**
     * In case the CreatorOperation was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CreatorOperationUpdateInput, CreatorOperationUncheckedUpdateInput>
  }

  /**
   * CreatorOperation delete
   */
  export type CreatorOperationDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorOperation
     */
    select?: CreatorOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorOperation
     */
    omit?: CreatorOperationOmit<ExtArgs> | null
    /**
     * Filter which CreatorOperation to delete.
     */
    where: CreatorOperationWhereUniqueInput
  }

  /**
   * CreatorOperation deleteMany
   */
  export type CreatorOperationDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CreatorOperations to delete
     */
    where?: CreatorOperationWhereInput
    /**
     * Limit how many CreatorOperations to delete.
     */
    limit?: number
  }

  /**
   * CreatorOperation without action
   */
  export type CreatorOperationDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorOperation
     */
    select?: CreatorOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorOperation
     */
    omit?: CreatorOperationOmit<ExtArgs> | null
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


  export const RecommendationCandidateScalarFieldEnum: {
    id: 'id',
    authorId: 'authorId',
    surface: 'surface',
    title: 'title',
    tags: 'tags',
    engagement: 'engagement',
    freshnessMs: 'freshnessMs',
    createdAt: 'createdAt'
  };

  export type RecommendationCandidateScalarFieldEnum = (typeof RecommendationCandidateScalarFieldEnum)[keyof typeof RecommendationCandidateScalarFieldEnum]


  export const CreatorBioProfileScalarFieldEnum: {
    userId: 'userId',
    headline: 'headline',
    links: 'links',
    updatedAt: 'updatedAt'
  };

  export type CreatorBioProfileScalarFieldEnum = (typeof CreatorBioProfileScalarFieldEnum)[keyof typeof CreatorBioProfileScalarFieldEnum]


  export const CreatorSubscriptionScalarFieldEnum: {
    id: 'id',
    subscriberId: 'subscriberId',
    creatorId: 'creatorId',
    tier: 'tier',
    testMode: 'testMode',
    createdAt: 'createdAt'
  };

  export type CreatorSubscriptionScalarFieldEnum = (typeof CreatorSubscriptionScalarFieldEnum)[keyof typeof CreatorSubscriptionScalarFieldEnum]


  export const CreatorTipScalarFieldEnum: {
    id: 'id',
    senderId: 'senderId',
    creatorId: 'creatorId',
    amountCents: 'amountCents',
    currency: 'currency',
    note: 'note',
    testMode: 'testMode',
    createdAt: 'createdAt'
  };

  export type CreatorTipScalarFieldEnum = (typeof CreatorTipScalarFieldEnum)[keyof typeof CreatorTipScalarFieldEnum]


  export const CreatorOperationScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    idempotencyKey: 'idempotencyKey',
    resourceId: 'resourceId',
    action: 'action',
    createdAt: 'createdAt'
  };

  export type CreatorOperationScalarFieldEnum = (typeof CreatorOperationScalarFieldEnum)[keyof typeof CreatorOperationScalarFieldEnum]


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


  export const JsonNullValueFilter: {
    DbNull: typeof DbNull,
    JsonNull: typeof JsonNull,
    AnyNull: typeof AnyNull
  };

  export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter]


  export const NullsOrder: {
    first: 'first',
    last: 'last'
  };

  export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder]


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
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'Int[]'
   */
  export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>
    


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
   * Reference to a field of type 'Boolean'
   */
  export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>
    
  /**
   * Deep Input Types
   */


  export type RecommendationCandidateWhereInput = {
    AND?: RecommendationCandidateWhereInput | RecommendationCandidateWhereInput[]
    OR?: RecommendationCandidateWhereInput[]
    NOT?: RecommendationCandidateWhereInput | RecommendationCandidateWhereInput[]
    id?: UuidFilter<"RecommendationCandidate"> | string
    authorId?: UuidFilter<"RecommendationCandidate"> | string
    surface?: StringFilter<"RecommendationCandidate"> | string
    title?: StringFilter<"RecommendationCandidate"> | string
    tags?: StringNullableListFilter<"RecommendationCandidate">
    engagement?: FloatFilter<"RecommendationCandidate"> | number
    freshnessMs?: IntFilter<"RecommendationCandidate"> | number
    createdAt?: DateTimeFilter<"RecommendationCandidate"> | Date | string
  }

  export type RecommendationCandidateOrderByWithRelationInput = {
    id?: SortOrder
    authorId?: SortOrder
    surface?: SortOrder
    title?: SortOrder
    tags?: SortOrder
    engagement?: SortOrder
    freshnessMs?: SortOrder
    createdAt?: SortOrder
  }

  export type RecommendationCandidateWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: RecommendationCandidateWhereInput | RecommendationCandidateWhereInput[]
    OR?: RecommendationCandidateWhereInput[]
    NOT?: RecommendationCandidateWhereInput | RecommendationCandidateWhereInput[]
    authorId?: UuidFilter<"RecommendationCandidate"> | string
    surface?: StringFilter<"RecommendationCandidate"> | string
    title?: StringFilter<"RecommendationCandidate"> | string
    tags?: StringNullableListFilter<"RecommendationCandidate">
    engagement?: FloatFilter<"RecommendationCandidate"> | number
    freshnessMs?: IntFilter<"RecommendationCandidate"> | number
    createdAt?: DateTimeFilter<"RecommendationCandidate"> | Date | string
  }, "id">

  export type RecommendationCandidateOrderByWithAggregationInput = {
    id?: SortOrder
    authorId?: SortOrder
    surface?: SortOrder
    title?: SortOrder
    tags?: SortOrder
    engagement?: SortOrder
    freshnessMs?: SortOrder
    createdAt?: SortOrder
    _count?: RecommendationCandidateCountOrderByAggregateInput
    _avg?: RecommendationCandidateAvgOrderByAggregateInput
    _max?: RecommendationCandidateMaxOrderByAggregateInput
    _min?: RecommendationCandidateMinOrderByAggregateInput
    _sum?: RecommendationCandidateSumOrderByAggregateInput
  }

  export type RecommendationCandidateScalarWhereWithAggregatesInput = {
    AND?: RecommendationCandidateScalarWhereWithAggregatesInput | RecommendationCandidateScalarWhereWithAggregatesInput[]
    OR?: RecommendationCandidateScalarWhereWithAggregatesInput[]
    NOT?: RecommendationCandidateScalarWhereWithAggregatesInput | RecommendationCandidateScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"RecommendationCandidate"> | string
    authorId?: UuidWithAggregatesFilter<"RecommendationCandidate"> | string
    surface?: StringWithAggregatesFilter<"RecommendationCandidate"> | string
    title?: StringWithAggregatesFilter<"RecommendationCandidate"> | string
    tags?: StringNullableListFilter<"RecommendationCandidate">
    engagement?: FloatWithAggregatesFilter<"RecommendationCandidate"> | number
    freshnessMs?: IntWithAggregatesFilter<"RecommendationCandidate"> | number
    createdAt?: DateTimeWithAggregatesFilter<"RecommendationCandidate"> | Date | string
  }

  export type CreatorBioProfileWhereInput = {
    AND?: CreatorBioProfileWhereInput | CreatorBioProfileWhereInput[]
    OR?: CreatorBioProfileWhereInput[]
    NOT?: CreatorBioProfileWhereInput | CreatorBioProfileWhereInput[]
    userId?: UuidFilter<"CreatorBioProfile"> | string
    headline?: StringFilter<"CreatorBioProfile"> | string
    links?: JsonFilter<"CreatorBioProfile">
    updatedAt?: DateTimeFilter<"CreatorBioProfile"> | Date | string
  }

  export type CreatorBioProfileOrderByWithRelationInput = {
    userId?: SortOrder
    headline?: SortOrder
    links?: SortOrder
    updatedAt?: SortOrder
  }

  export type CreatorBioProfileWhereUniqueInput = Prisma.AtLeast<{
    userId?: string
    AND?: CreatorBioProfileWhereInput | CreatorBioProfileWhereInput[]
    OR?: CreatorBioProfileWhereInput[]
    NOT?: CreatorBioProfileWhereInput | CreatorBioProfileWhereInput[]
    headline?: StringFilter<"CreatorBioProfile"> | string
    links?: JsonFilter<"CreatorBioProfile">
    updatedAt?: DateTimeFilter<"CreatorBioProfile"> | Date | string
  }, "userId">

  export type CreatorBioProfileOrderByWithAggregationInput = {
    userId?: SortOrder
    headline?: SortOrder
    links?: SortOrder
    updatedAt?: SortOrder
    _count?: CreatorBioProfileCountOrderByAggregateInput
    _max?: CreatorBioProfileMaxOrderByAggregateInput
    _min?: CreatorBioProfileMinOrderByAggregateInput
  }

  export type CreatorBioProfileScalarWhereWithAggregatesInput = {
    AND?: CreatorBioProfileScalarWhereWithAggregatesInput | CreatorBioProfileScalarWhereWithAggregatesInput[]
    OR?: CreatorBioProfileScalarWhereWithAggregatesInput[]
    NOT?: CreatorBioProfileScalarWhereWithAggregatesInput | CreatorBioProfileScalarWhereWithAggregatesInput[]
    userId?: UuidWithAggregatesFilter<"CreatorBioProfile"> | string
    headline?: StringWithAggregatesFilter<"CreatorBioProfile"> | string
    links?: JsonWithAggregatesFilter<"CreatorBioProfile">
    updatedAt?: DateTimeWithAggregatesFilter<"CreatorBioProfile"> | Date | string
  }

  export type CreatorSubscriptionWhereInput = {
    AND?: CreatorSubscriptionWhereInput | CreatorSubscriptionWhereInput[]
    OR?: CreatorSubscriptionWhereInput[]
    NOT?: CreatorSubscriptionWhereInput | CreatorSubscriptionWhereInput[]
    id?: UuidFilter<"CreatorSubscription"> | string
    subscriberId?: UuidFilter<"CreatorSubscription"> | string
    creatorId?: UuidFilter<"CreatorSubscription"> | string
    tier?: StringFilter<"CreatorSubscription"> | string
    testMode?: BoolFilter<"CreatorSubscription"> | boolean
    createdAt?: DateTimeFilter<"CreatorSubscription"> | Date | string
  }

  export type CreatorSubscriptionOrderByWithRelationInput = {
    id?: SortOrder
    subscriberId?: SortOrder
    creatorId?: SortOrder
    tier?: SortOrder
    testMode?: SortOrder
    createdAt?: SortOrder
  }

  export type CreatorSubscriptionWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    subscriberId_creatorId?: CreatorSubscriptionSubscriberIdCreatorIdCompoundUniqueInput
    AND?: CreatorSubscriptionWhereInput | CreatorSubscriptionWhereInput[]
    OR?: CreatorSubscriptionWhereInput[]
    NOT?: CreatorSubscriptionWhereInput | CreatorSubscriptionWhereInput[]
    subscriberId?: UuidFilter<"CreatorSubscription"> | string
    creatorId?: UuidFilter<"CreatorSubscription"> | string
    tier?: StringFilter<"CreatorSubscription"> | string
    testMode?: BoolFilter<"CreatorSubscription"> | boolean
    createdAt?: DateTimeFilter<"CreatorSubscription"> | Date | string
  }, "id" | "subscriberId_creatorId">

  export type CreatorSubscriptionOrderByWithAggregationInput = {
    id?: SortOrder
    subscriberId?: SortOrder
    creatorId?: SortOrder
    tier?: SortOrder
    testMode?: SortOrder
    createdAt?: SortOrder
    _count?: CreatorSubscriptionCountOrderByAggregateInput
    _max?: CreatorSubscriptionMaxOrderByAggregateInput
    _min?: CreatorSubscriptionMinOrderByAggregateInput
  }

  export type CreatorSubscriptionScalarWhereWithAggregatesInput = {
    AND?: CreatorSubscriptionScalarWhereWithAggregatesInput | CreatorSubscriptionScalarWhereWithAggregatesInput[]
    OR?: CreatorSubscriptionScalarWhereWithAggregatesInput[]
    NOT?: CreatorSubscriptionScalarWhereWithAggregatesInput | CreatorSubscriptionScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"CreatorSubscription"> | string
    subscriberId?: UuidWithAggregatesFilter<"CreatorSubscription"> | string
    creatorId?: UuidWithAggregatesFilter<"CreatorSubscription"> | string
    tier?: StringWithAggregatesFilter<"CreatorSubscription"> | string
    testMode?: BoolWithAggregatesFilter<"CreatorSubscription"> | boolean
    createdAt?: DateTimeWithAggregatesFilter<"CreatorSubscription"> | Date | string
  }

  export type CreatorTipWhereInput = {
    AND?: CreatorTipWhereInput | CreatorTipWhereInput[]
    OR?: CreatorTipWhereInput[]
    NOT?: CreatorTipWhereInput | CreatorTipWhereInput[]
    id?: UuidFilter<"CreatorTip"> | string
    senderId?: UuidFilter<"CreatorTip"> | string
    creatorId?: UuidFilter<"CreatorTip"> | string
    amountCents?: IntFilter<"CreatorTip"> | number
    currency?: StringFilter<"CreatorTip"> | string
    note?: StringNullableFilter<"CreatorTip"> | string | null
    testMode?: BoolFilter<"CreatorTip"> | boolean
    createdAt?: DateTimeFilter<"CreatorTip"> | Date | string
  }

  export type CreatorTipOrderByWithRelationInput = {
    id?: SortOrder
    senderId?: SortOrder
    creatorId?: SortOrder
    amountCents?: SortOrder
    currency?: SortOrder
    note?: SortOrderInput | SortOrder
    testMode?: SortOrder
    createdAt?: SortOrder
  }

  export type CreatorTipWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: CreatorTipWhereInput | CreatorTipWhereInput[]
    OR?: CreatorTipWhereInput[]
    NOT?: CreatorTipWhereInput | CreatorTipWhereInput[]
    senderId?: UuidFilter<"CreatorTip"> | string
    creatorId?: UuidFilter<"CreatorTip"> | string
    amountCents?: IntFilter<"CreatorTip"> | number
    currency?: StringFilter<"CreatorTip"> | string
    note?: StringNullableFilter<"CreatorTip"> | string | null
    testMode?: BoolFilter<"CreatorTip"> | boolean
    createdAt?: DateTimeFilter<"CreatorTip"> | Date | string
  }, "id">

  export type CreatorTipOrderByWithAggregationInput = {
    id?: SortOrder
    senderId?: SortOrder
    creatorId?: SortOrder
    amountCents?: SortOrder
    currency?: SortOrder
    note?: SortOrderInput | SortOrder
    testMode?: SortOrder
    createdAt?: SortOrder
    _count?: CreatorTipCountOrderByAggregateInput
    _avg?: CreatorTipAvgOrderByAggregateInput
    _max?: CreatorTipMaxOrderByAggregateInput
    _min?: CreatorTipMinOrderByAggregateInput
    _sum?: CreatorTipSumOrderByAggregateInput
  }

  export type CreatorTipScalarWhereWithAggregatesInput = {
    AND?: CreatorTipScalarWhereWithAggregatesInput | CreatorTipScalarWhereWithAggregatesInput[]
    OR?: CreatorTipScalarWhereWithAggregatesInput[]
    NOT?: CreatorTipScalarWhereWithAggregatesInput | CreatorTipScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"CreatorTip"> | string
    senderId?: UuidWithAggregatesFilter<"CreatorTip"> | string
    creatorId?: UuidWithAggregatesFilter<"CreatorTip"> | string
    amountCents?: IntWithAggregatesFilter<"CreatorTip"> | number
    currency?: StringWithAggregatesFilter<"CreatorTip"> | string
    note?: StringNullableWithAggregatesFilter<"CreatorTip"> | string | null
    testMode?: BoolWithAggregatesFilter<"CreatorTip"> | boolean
    createdAt?: DateTimeWithAggregatesFilter<"CreatorTip"> | Date | string
  }

  export type CreatorOperationWhereInput = {
    AND?: CreatorOperationWhereInput | CreatorOperationWhereInput[]
    OR?: CreatorOperationWhereInput[]
    NOT?: CreatorOperationWhereInput | CreatorOperationWhereInput[]
    id?: UuidFilter<"CreatorOperation"> | string
    userId?: UuidFilter<"CreatorOperation"> | string
    idempotencyKey?: UuidFilter<"CreatorOperation"> | string
    resourceId?: UuidFilter<"CreatorOperation"> | string
    action?: StringFilter<"CreatorOperation"> | string
    createdAt?: DateTimeFilter<"CreatorOperation"> | Date | string
  }

  export type CreatorOperationOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    resourceId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type CreatorOperationWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    userId_idempotencyKey?: CreatorOperationUserIdIdempotencyKeyCompoundUniqueInput
    AND?: CreatorOperationWhereInput | CreatorOperationWhereInput[]
    OR?: CreatorOperationWhereInput[]
    NOT?: CreatorOperationWhereInput | CreatorOperationWhereInput[]
    userId?: UuidFilter<"CreatorOperation"> | string
    idempotencyKey?: UuidFilter<"CreatorOperation"> | string
    resourceId?: UuidFilter<"CreatorOperation"> | string
    action?: StringFilter<"CreatorOperation"> | string
    createdAt?: DateTimeFilter<"CreatorOperation"> | Date | string
  }, "id" | "userId_idempotencyKey">

  export type CreatorOperationOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    resourceId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
    _count?: CreatorOperationCountOrderByAggregateInput
    _max?: CreatorOperationMaxOrderByAggregateInput
    _min?: CreatorOperationMinOrderByAggregateInput
  }

  export type CreatorOperationScalarWhereWithAggregatesInput = {
    AND?: CreatorOperationScalarWhereWithAggregatesInput | CreatorOperationScalarWhereWithAggregatesInput[]
    OR?: CreatorOperationScalarWhereWithAggregatesInput[]
    NOT?: CreatorOperationScalarWhereWithAggregatesInput | CreatorOperationScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"CreatorOperation"> | string
    userId?: UuidWithAggregatesFilter<"CreatorOperation"> | string
    idempotencyKey?: UuidWithAggregatesFilter<"CreatorOperation"> | string
    resourceId?: UuidWithAggregatesFilter<"CreatorOperation"> | string
    action?: StringWithAggregatesFilter<"CreatorOperation"> | string
    createdAt?: DateTimeWithAggregatesFilter<"CreatorOperation"> | Date | string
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

  export type RecommendationCandidateCreateInput = {
    id?: string
    authorId: string
    surface: string
    title: string
    tags?: RecommendationCandidateCreatetagsInput | string[]
    engagement?: number
    freshnessMs?: number
    createdAt?: Date | string
  }

  export type RecommendationCandidateUncheckedCreateInput = {
    id?: string
    authorId: string
    surface: string
    title: string
    tags?: RecommendationCandidateCreatetagsInput | string[]
    engagement?: number
    freshnessMs?: number
    createdAt?: Date | string
  }

  export type RecommendationCandidateUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    authorId?: StringFieldUpdateOperationsInput | string
    surface?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    tags?: RecommendationCandidateUpdatetagsInput | string[]
    engagement?: FloatFieldUpdateOperationsInput | number
    freshnessMs?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RecommendationCandidateUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    authorId?: StringFieldUpdateOperationsInput | string
    surface?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    tags?: RecommendationCandidateUpdatetagsInput | string[]
    engagement?: FloatFieldUpdateOperationsInput | number
    freshnessMs?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RecommendationCandidateCreateManyInput = {
    id?: string
    authorId: string
    surface: string
    title: string
    tags?: RecommendationCandidateCreatetagsInput | string[]
    engagement?: number
    freshnessMs?: number
    createdAt?: Date | string
  }

  export type RecommendationCandidateUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    authorId?: StringFieldUpdateOperationsInput | string
    surface?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    tags?: RecommendationCandidateUpdatetagsInput | string[]
    engagement?: FloatFieldUpdateOperationsInput | number
    freshnessMs?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RecommendationCandidateUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    authorId?: StringFieldUpdateOperationsInput | string
    surface?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    tags?: RecommendationCandidateUpdatetagsInput | string[]
    engagement?: FloatFieldUpdateOperationsInput | number
    freshnessMs?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorBioProfileCreateInput = {
    userId: string
    headline?: string
    links?: JsonNullValueInput | InputJsonValue
    updatedAt?: Date | string
  }

  export type CreatorBioProfileUncheckedCreateInput = {
    userId: string
    headline?: string
    links?: JsonNullValueInput | InputJsonValue
    updatedAt?: Date | string
  }

  export type CreatorBioProfileUpdateInput = {
    userId?: StringFieldUpdateOperationsInput | string
    headline?: StringFieldUpdateOperationsInput | string
    links?: JsonNullValueInput | InputJsonValue
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorBioProfileUncheckedUpdateInput = {
    userId?: StringFieldUpdateOperationsInput | string
    headline?: StringFieldUpdateOperationsInput | string
    links?: JsonNullValueInput | InputJsonValue
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorBioProfileCreateManyInput = {
    userId: string
    headline?: string
    links?: JsonNullValueInput | InputJsonValue
    updatedAt?: Date | string
  }

  export type CreatorBioProfileUpdateManyMutationInput = {
    userId?: StringFieldUpdateOperationsInput | string
    headline?: StringFieldUpdateOperationsInput | string
    links?: JsonNullValueInput | InputJsonValue
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorBioProfileUncheckedUpdateManyInput = {
    userId?: StringFieldUpdateOperationsInput | string
    headline?: StringFieldUpdateOperationsInput | string
    links?: JsonNullValueInput | InputJsonValue
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorSubscriptionCreateInput = {
    id?: string
    subscriberId: string
    creatorId: string
    tier: string
    testMode?: boolean
    createdAt?: Date | string
  }

  export type CreatorSubscriptionUncheckedCreateInput = {
    id?: string
    subscriberId: string
    creatorId: string
    tier: string
    testMode?: boolean
    createdAt?: Date | string
  }

  export type CreatorSubscriptionUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    subscriberId?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    tier?: StringFieldUpdateOperationsInput | string
    testMode?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorSubscriptionUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    subscriberId?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    tier?: StringFieldUpdateOperationsInput | string
    testMode?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorSubscriptionCreateManyInput = {
    id?: string
    subscriberId: string
    creatorId: string
    tier: string
    testMode?: boolean
    createdAt?: Date | string
  }

  export type CreatorSubscriptionUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    subscriberId?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    tier?: StringFieldUpdateOperationsInput | string
    testMode?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorSubscriptionUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    subscriberId?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    tier?: StringFieldUpdateOperationsInput | string
    testMode?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorTipCreateInput = {
    id?: string
    senderId: string
    creatorId: string
    amountCents: number
    currency: string
    note?: string | null
    testMode?: boolean
    createdAt?: Date | string
  }

  export type CreatorTipUncheckedCreateInput = {
    id?: string
    senderId: string
    creatorId: string
    amountCents: number
    currency: string
    note?: string | null
    testMode?: boolean
    createdAt?: Date | string
  }

  export type CreatorTipUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    amountCents?: IntFieldUpdateOperationsInput | number
    currency?: StringFieldUpdateOperationsInput | string
    note?: NullableStringFieldUpdateOperationsInput | string | null
    testMode?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorTipUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    amountCents?: IntFieldUpdateOperationsInput | number
    currency?: StringFieldUpdateOperationsInput | string
    note?: NullableStringFieldUpdateOperationsInput | string | null
    testMode?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorTipCreateManyInput = {
    id?: string
    senderId: string
    creatorId: string
    amountCents: number
    currency: string
    note?: string | null
    testMode?: boolean
    createdAt?: Date | string
  }

  export type CreatorTipUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    amountCents?: IntFieldUpdateOperationsInput | number
    currency?: StringFieldUpdateOperationsInput | string
    note?: NullableStringFieldUpdateOperationsInput | string | null
    testMode?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorTipUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    amountCents?: IntFieldUpdateOperationsInput | number
    currency?: StringFieldUpdateOperationsInput | string
    note?: NullableStringFieldUpdateOperationsInput | string | null
    testMode?: BoolFieldUpdateOperationsInput | boolean
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorOperationCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    resourceId: string
    action: string
    createdAt?: Date | string
  }

  export type CreatorOperationUncheckedCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    resourceId: string
    action: string
    createdAt?: Date | string
  }

  export type CreatorOperationUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    resourceId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorOperationUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    resourceId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorOperationCreateManyInput = {
    id?: string
    userId: string
    idempotencyKey: string
    resourceId: string
    action: string
    createdAt?: Date | string
  }

  export type CreatorOperationUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    resourceId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorOperationUncheckedUpdateManyInput = {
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

  export type StringNullableListFilter<$PrismaModel = never> = {
    equals?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    has?: string | StringFieldRefInput<$PrismaModel> | null
    hasEvery?: string[] | ListStringFieldRefInput<$PrismaModel>
    hasSome?: string[] | ListStringFieldRefInput<$PrismaModel>
    isEmpty?: boolean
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

  export type RecommendationCandidateCountOrderByAggregateInput = {
    id?: SortOrder
    authorId?: SortOrder
    surface?: SortOrder
    title?: SortOrder
    tags?: SortOrder
    engagement?: SortOrder
    freshnessMs?: SortOrder
    createdAt?: SortOrder
  }

  export type RecommendationCandidateAvgOrderByAggregateInput = {
    engagement?: SortOrder
    freshnessMs?: SortOrder
  }

  export type RecommendationCandidateMaxOrderByAggregateInput = {
    id?: SortOrder
    authorId?: SortOrder
    surface?: SortOrder
    title?: SortOrder
    engagement?: SortOrder
    freshnessMs?: SortOrder
    createdAt?: SortOrder
  }

  export type RecommendationCandidateMinOrderByAggregateInput = {
    id?: SortOrder
    authorId?: SortOrder
    surface?: SortOrder
    title?: SortOrder
    engagement?: SortOrder
    freshnessMs?: SortOrder
    createdAt?: SortOrder
  }

  export type RecommendationCandidateSumOrderByAggregateInput = {
    engagement?: SortOrder
    freshnessMs?: SortOrder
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

  export type CreatorBioProfileCountOrderByAggregateInput = {
    userId?: SortOrder
    headline?: SortOrder
    links?: SortOrder
    updatedAt?: SortOrder
  }

  export type CreatorBioProfileMaxOrderByAggregateInput = {
    userId?: SortOrder
    headline?: SortOrder
    updatedAt?: SortOrder
  }

  export type CreatorBioProfileMinOrderByAggregateInput = {
    userId?: SortOrder
    headline?: SortOrder
    updatedAt?: SortOrder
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

  export type BoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type CreatorSubscriptionSubscriberIdCreatorIdCompoundUniqueInput = {
    subscriberId: string
    creatorId: string
  }

  export type CreatorSubscriptionCountOrderByAggregateInput = {
    id?: SortOrder
    subscriberId?: SortOrder
    creatorId?: SortOrder
    tier?: SortOrder
    testMode?: SortOrder
    createdAt?: SortOrder
  }

  export type CreatorSubscriptionMaxOrderByAggregateInput = {
    id?: SortOrder
    subscriberId?: SortOrder
    creatorId?: SortOrder
    tier?: SortOrder
    testMode?: SortOrder
    createdAt?: SortOrder
  }

  export type CreatorSubscriptionMinOrderByAggregateInput = {
    id?: SortOrder
    subscriberId?: SortOrder
    creatorId?: SortOrder
    tier?: SortOrder
    testMode?: SortOrder
    createdAt?: SortOrder
  }

  export type BoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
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

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type CreatorTipCountOrderByAggregateInput = {
    id?: SortOrder
    senderId?: SortOrder
    creatorId?: SortOrder
    amountCents?: SortOrder
    currency?: SortOrder
    note?: SortOrder
    testMode?: SortOrder
    createdAt?: SortOrder
  }

  export type CreatorTipAvgOrderByAggregateInput = {
    amountCents?: SortOrder
  }

  export type CreatorTipMaxOrderByAggregateInput = {
    id?: SortOrder
    senderId?: SortOrder
    creatorId?: SortOrder
    amountCents?: SortOrder
    currency?: SortOrder
    note?: SortOrder
    testMode?: SortOrder
    createdAt?: SortOrder
  }

  export type CreatorTipMinOrderByAggregateInput = {
    id?: SortOrder
    senderId?: SortOrder
    creatorId?: SortOrder
    amountCents?: SortOrder
    currency?: SortOrder
    note?: SortOrder
    testMode?: SortOrder
    createdAt?: SortOrder
  }

  export type CreatorTipSumOrderByAggregateInput = {
    amountCents?: SortOrder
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

  export type CreatorOperationUserIdIdempotencyKeyCompoundUniqueInput = {
    userId: string
    idempotencyKey: string
  }

  export type CreatorOperationCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    resourceId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type CreatorOperationMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    resourceId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type CreatorOperationMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    resourceId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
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

  export type RecommendationCandidateCreatetagsInput = {
    set: string[]
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type RecommendationCandidateUpdatetagsInput = {
    set?: string[]
    push?: string | string[]
  }

  export type FloatFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type BoolFieldUpdateOperationsInput = {
    set?: boolean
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