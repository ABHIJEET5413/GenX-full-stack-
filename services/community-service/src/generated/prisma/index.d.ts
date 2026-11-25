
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
 * Model Community
 * 
 */
export type Community = $Result.DefaultSelection<Prisma.$CommunityPayload>
/**
 * Model CommunityMember
 * 
 */
export type CommunityMember = $Result.DefaultSelection<Prisma.$CommunityMemberPayload>
/**
 * Model ModerationItem
 * 
 */
export type ModerationItem = $Result.DefaultSelection<Prisma.$ModerationItemPayload>
/**
 * Model CreatorPage
 * 
 */
export type CreatorPage = $Result.DefaultSelection<Prisma.$CreatorPagePayload>
/**
 * Model CommunityEvent
 * 
 */
export type CommunityEvent = $Result.DefaultSelection<Prisma.$CommunityEventPayload>
/**
 * Model EventRsvp
 * 
 */
export type EventRsvp = $Result.DefaultSelection<Prisma.$EventRsvpPayload>
/**
 * Model MarketplaceListing
 * 
 */
export type MarketplaceListing = $Result.DefaultSelection<Prisma.$MarketplaceListingPayload>
/**
 * Model CommunityOperation
 * 
 */
export type CommunityOperation = $Result.DefaultSelection<Prisma.$CommunityOperationPayload>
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
 * // Fetch zero or more Communities
 * const communities = await prisma.community.findMany()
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
   * // Fetch zero or more Communities
   * const communities = await prisma.community.findMany()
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
   * `prisma.community`: Exposes CRUD operations for the **Community** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Communities
    * const communities = await prisma.community.findMany()
    * ```
    */
  get community(): Prisma.CommunityDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.communityMember`: Exposes CRUD operations for the **CommunityMember** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more CommunityMembers
    * const communityMembers = await prisma.communityMember.findMany()
    * ```
    */
  get communityMember(): Prisma.CommunityMemberDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.moderationItem`: Exposes CRUD operations for the **ModerationItem** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more ModerationItems
    * const moderationItems = await prisma.moderationItem.findMany()
    * ```
    */
  get moderationItem(): Prisma.ModerationItemDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.creatorPage`: Exposes CRUD operations for the **CreatorPage** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more CreatorPages
    * const creatorPages = await prisma.creatorPage.findMany()
    * ```
    */
  get creatorPage(): Prisma.CreatorPageDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.communityEvent`: Exposes CRUD operations for the **CommunityEvent** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more CommunityEvents
    * const communityEvents = await prisma.communityEvent.findMany()
    * ```
    */
  get communityEvent(): Prisma.CommunityEventDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.eventRsvp`: Exposes CRUD operations for the **EventRsvp** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more EventRsvps
    * const eventRsvps = await prisma.eventRsvp.findMany()
    * ```
    */
  get eventRsvp(): Prisma.EventRsvpDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.marketplaceListing`: Exposes CRUD operations for the **MarketplaceListing** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more MarketplaceListings
    * const marketplaceListings = await prisma.marketplaceListing.findMany()
    * ```
    */
  get marketplaceListing(): Prisma.MarketplaceListingDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.communityOperation`: Exposes CRUD operations for the **CommunityOperation** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more CommunityOperations
    * const communityOperations = await prisma.communityOperation.findMany()
    * ```
    */
  get communityOperation(): Prisma.CommunityOperationDelegate<ExtArgs, ClientOptions>;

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
    Community: 'Community',
    CommunityMember: 'CommunityMember',
    ModerationItem: 'ModerationItem',
    CreatorPage: 'CreatorPage',
    CommunityEvent: 'CommunityEvent',
    EventRsvp: 'EventRsvp',
    MarketplaceListing: 'MarketplaceListing',
    CommunityOperation: 'CommunityOperation',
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
      modelProps: "community" | "communityMember" | "moderationItem" | "creatorPage" | "communityEvent" | "eventRsvp" | "marketplaceListing" | "communityOperation" | "outboxEvent"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      Community: {
        payload: Prisma.$CommunityPayload<ExtArgs>
        fields: Prisma.CommunityFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CommunityFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CommunityFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityPayload>
          }
          findFirst: {
            args: Prisma.CommunityFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CommunityFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityPayload>
          }
          findMany: {
            args: Prisma.CommunityFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityPayload>[]
          }
          create: {
            args: Prisma.CommunityCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityPayload>
          }
          createMany: {
            args: Prisma.CommunityCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.CommunityCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityPayload>[]
          }
          delete: {
            args: Prisma.CommunityDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityPayload>
          }
          update: {
            args: Prisma.CommunityUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityPayload>
          }
          deleteMany: {
            args: Prisma.CommunityDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CommunityUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.CommunityUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityPayload>[]
          }
          upsert: {
            args: Prisma.CommunityUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityPayload>
          }
          aggregate: {
            args: Prisma.CommunityAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCommunity>
          }
          groupBy: {
            args: Prisma.CommunityGroupByArgs<ExtArgs>
            result: $Utils.Optional<CommunityGroupByOutputType>[]
          }
          count: {
            args: Prisma.CommunityCountArgs<ExtArgs>
            result: $Utils.Optional<CommunityCountAggregateOutputType> | number
          }
        }
      }
      CommunityMember: {
        payload: Prisma.$CommunityMemberPayload<ExtArgs>
        fields: Prisma.CommunityMemberFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CommunityMemberFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityMemberPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CommunityMemberFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityMemberPayload>
          }
          findFirst: {
            args: Prisma.CommunityMemberFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityMemberPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CommunityMemberFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityMemberPayload>
          }
          findMany: {
            args: Prisma.CommunityMemberFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityMemberPayload>[]
          }
          create: {
            args: Prisma.CommunityMemberCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityMemberPayload>
          }
          createMany: {
            args: Prisma.CommunityMemberCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.CommunityMemberCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityMemberPayload>[]
          }
          delete: {
            args: Prisma.CommunityMemberDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityMemberPayload>
          }
          update: {
            args: Prisma.CommunityMemberUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityMemberPayload>
          }
          deleteMany: {
            args: Prisma.CommunityMemberDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CommunityMemberUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.CommunityMemberUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityMemberPayload>[]
          }
          upsert: {
            args: Prisma.CommunityMemberUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityMemberPayload>
          }
          aggregate: {
            args: Prisma.CommunityMemberAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCommunityMember>
          }
          groupBy: {
            args: Prisma.CommunityMemberGroupByArgs<ExtArgs>
            result: $Utils.Optional<CommunityMemberGroupByOutputType>[]
          }
          count: {
            args: Prisma.CommunityMemberCountArgs<ExtArgs>
            result: $Utils.Optional<CommunityMemberCountAggregateOutputType> | number
          }
        }
      }
      ModerationItem: {
        payload: Prisma.$ModerationItemPayload<ExtArgs>
        fields: Prisma.ModerationItemFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ModerationItemFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ModerationItemPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ModerationItemFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ModerationItemPayload>
          }
          findFirst: {
            args: Prisma.ModerationItemFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ModerationItemPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ModerationItemFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ModerationItemPayload>
          }
          findMany: {
            args: Prisma.ModerationItemFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ModerationItemPayload>[]
          }
          create: {
            args: Prisma.ModerationItemCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ModerationItemPayload>
          }
          createMany: {
            args: Prisma.ModerationItemCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ModerationItemCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ModerationItemPayload>[]
          }
          delete: {
            args: Prisma.ModerationItemDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ModerationItemPayload>
          }
          update: {
            args: Prisma.ModerationItemUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ModerationItemPayload>
          }
          deleteMany: {
            args: Prisma.ModerationItemDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ModerationItemUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ModerationItemUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ModerationItemPayload>[]
          }
          upsert: {
            args: Prisma.ModerationItemUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ModerationItemPayload>
          }
          aggregate: {
            args: Prisma.ModerationItemAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateModerationItem>
          }
          groupBy: {
            args: Prisma.ModerationItemGroupByArgs<ExtArgs>
            result: $Utils.Optional<ModerationItemGroupByOutputType>[]
          }
          count: {
            args: Prisma.ModerationItemCountArgs<ExtArgs>
            result: $Utils.Optional<ModerationItemCountAggregateOutputType> | number
          }
        }
      }
      CreatorPage: {
        payload: Prisma.$CreatorPagePayload<ExtArgs>
        fields: Prisma.CreatorPageFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CreatorPageFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorPagePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CreatorPageFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorPagePayload>
          }
          findFirst: {
            args: Prisma.CreatorPageFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorPagePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CreatorPageFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorPagePayload>
          }
          findMany: {
            args: Prisma.CreatorPageFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorPagePayload>[]
          }
          create: {
            args: Prisma.CreatorPageCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorPagePayload>
          }
          createMany: {
            args: Prisma.CreatorPageCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.CreatorPageCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorPagePayload>[]
          }
          delete: {
            args: Prisma.CreatorPageDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorPagePayload>
          }
          update: {
            args: Prisma.CreatorPageUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorPagePayload>
          }
          deleteMany: {
            args: Prisma.CreatorPageDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CreatorPageUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.CreatorPageUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorPagePayload>[]
          }
          upsert: {
            args: Prisma.CreatorPageUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CreatorPagePayload>
          }
          aggregate: {
            args: Prisma.CreatorPageAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCreatorPage>
          }
          groupBy: {
            args: Prisma.CreatorPageGroupByArgs<ExtArgs>
            result: $Utils.Optional<CreatorPageGroupByOutputType>[]
          }
          count: {
            args: Prisma.CreatorPageCountArgs<ExtArgs>
            result: $Utils.Optional<CreatorPageCountAggregateOutputType> | number
          }
        }
      }
      CommunityEvent: {
        payload: Prisma.$CommunityEventPayload<ExtArgs>
        fields: Prisma.CommunityEventFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CommunityEventFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityEventPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CommunityEventFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityEventPayload>
          }
          findFirst: {
            args: Prisma.CommunityEventFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityEventPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CommunityEventFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityEventPayload>
          }
          findMany: {
            args: Prisma.CommunityEventFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityEventPayload>[]
          }
          create: {
            args: Prisma.CommunityEventCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityEventPayload>
          }
          createMany: {
            args: Prisma.CommunityEventCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.CommunityEventCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityEventPayload>[]
          }
          delete: {
            args: Prisma.CommunityEventDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityEventPayload>
          }
          update: {
            args: Prisma.CommunityEventUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityEventPayload>
          }
          deleteMany: {
            args: Prisma.CommunityEventDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CommunityEventUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.CommunityEventUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityEventPayload>[]
          }
          upsert: {
            args: Prisma.CommunityEventUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityEventPayload>
          }
          aggregate: {
            args: Prisma.CommunityEventAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCommunityEvent>
          }
          groupBy: {
            args: Prisma.CommunityEventGroupByArgs<ExtArgs>
            result: $Utils.Optional<CommunityEventGroupByOutputType>[]
          }
          count: {
            args: Prisma.CommunityEventCountArgs<ExtArgs>
            result: $Utils.Optional<CommunityEventCountAggregateOutputType> | number
          }
        }
      }
      EventRsvp: {
        payload: Prisma.$EventRsvpPayload<ExtArgs>
        fields: Prisma.EventRsvpFieldRefs
        operations: {
          findUnique: {
            args: Prisma.EventRsvpFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventRsvpPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.EventRsvpFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventRsvpPayload>
          }
          findFirst: {
            args: Prisma.EventRsvpFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventRsvpPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.EventRsvpFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventRsvpPayload>
          }
          findMany: {
            args: Prisma.EventRsvpFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventRsvpPayload>[]
          }
          create: {
            args: Prisma.EventRsvpCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventRsvpPayload>
          }
          createMany: {
            args: Prisma.EventRsvpCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.EventRsvpCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventRsvpPayload>[]
          }
          delete: {
            args: Prisma.EventRsvpDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventRsvpPayload>
          }
          update: {
            args: Prisma.EventRsvpUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventRsvpPayload>
          }
          deleteMany: {
            args: Prisma.EventRsvpDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.EventRsvpUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.EventRsvpUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventRsvpPayload>[]
          }
          upsert: {
            args: Prisma.EventRsvpUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EventRsvpPayload>
          }
          aggregate: {
            args: Prisma.EventRsvpAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateEventRsvp>
          }
          groupBy: {
            args: Prisma.EventRsvpGroupByArgs<ExtArgs>
            result: $Utils.Optional<EventRsvpGroupByOutputType>[]
          }
          count: {
            args: Prisma.EventRsvpCountArgs<ExtArgs>
            result: $Utils.Optional<EventRsvpCountAggregateOutputType> | number
          }
        }
      }
      MarketplaceListing: {
        payload: Prisma.$MarketplaceListingPayload<ExtArgs>
        fields: Prisma.MarketplaceListingFieldRefs
        operations: {
          findUnique: {
            args: Prisma.MarketplaceListingFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MarketplaceListingPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.MarketplaceListingFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MarketplaceListingPayload>
          }
          findFirst: {
            args: Prisma.MarketplaceListingFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MarketplaceListingPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.MarketplaceListingFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MarketplaceListingPayload>
          }
          findMany: {
            args: Prisma.MarketplaceListingFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MarketplaceListingPayload>[]
          }
          create: {
            args: Prisma.MarketplaceListingCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MarketplaceListingPayload>
          }
          createMany: {
            args: Prisma.MarketplaceListingCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.MarketplaceListingCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MarketplaceListingPayload>[]
          }
          delete: {
            args: Prisma.MarketplaceListingDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MarketplaceListingPayload>
          }
          update: {
            args: Prisma.MarketplaceListingUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MarketplaceListingPayload>
          }
          deleteMany: {
            args: Prisma.MarketplaceListingDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.MarketplaceListingUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.MarketplaceListingUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MarketplaceListingPayload>[]
          }
          upsert: {
            args: Prisma.MarketplaceListingUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MarketplaceListingPayload>
          }
          aggregate: {
            args: Prisma.MarketplaceListingAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateMarketplaceListing>
          }
          groupBy: {
            args: Prisma.MarketplaceListingGroupByArgs<ExtArgs>
            result: $Utils.Optional<MarketplaceListingGroupByOutputType>[]
          }
          count: {
            args: Prisma.MarketplaceListingCountArgs<ExtArgs>
            result: $Utils.Optional<MarketplaceListingCountAggregateOutputType> | number
          }
        }
      }
      CommunityOperation: {
        payload: Prisma.$CommunityOperationPayload<ExtArgs>
        fields: Prisma.CommunityOperationFieldRefs
        operations: {
          findUnique: {
            args: Prisma.CommunityOperationFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityOperationPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.CommunityOperationFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityOperationPayload>
          }
          findFirst: {
            args: Prisma.CommunityOperationFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityOperationPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.CommunityOperationFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityOperationPayload>
          }
          findMany: {
            args: Prisma.CommunityOperationFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityOperationPayload>[]
          }
          create: {
            args: Prisma.CommunityOperationCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityOperationPayload>
          }
          createMany: {
            args: Prisma.CommunityOperationCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.CommunityOperationCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityOperationPayload>[]
          }
          delete: {
            args: Prisma.CommunityOperationDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityOperationPayload>
          }
          update: {
            args: Prisma.CommunityOperationUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityOperationPayload>
          }
          deleteMany: {
            args: Prisma.CommunityOperationDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.CommunityOperationUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.CommunityOperationUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityOperationPayload>[]
          }
          upsert: {
            args: Prisma.CommunityOperationUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$CommunityOperationPayload>
          }
          aggregate: {
            args: Prisma.CommunityOperationAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateCommunityOperation>
          }
          groupBy: {
            args: Prisma.CommunityOperationGroupByArgs<ExtArgs>
            result: $Utils.Optional<CommunityOperationGroupByOutputType>[]
          }
          count: {
            args: Prisma.CommunityOperationCountArgs<ExtArgs>
            result: $Utils.Optional<CommunityOperationCountAggregateOutputType> | number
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
    community?: CommunityOmit
    communityMember?: CommunityMemberOmit
    moderationItem?: ModerationItemOmit
    creatorPage?: CreatorPageOmit
    communityEvent?: CommunityEventOmit
    eventRsvp?: EventRsvpOmit
    marketplaceListing?: MarketplaceListingOmit
    communityOperation?: CommunityOperationOmit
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
   * Count Type CommunityCountOutputType
   */

  export type CommunityCountOutputType = {
    members: number
    queueItems: number
  }

  export type CommunityCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    members?: boolean | CommunityCountOutputTypeCountMembersArgs
    queueItems?: boolean | CommunityCountOutputTypeCountQueueItemsArgs
  }

  // Custom InputTypes
  /**
   * CommunityCountOutputType without action
   */
  export type CommunityCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityCountOutputType
     */
    select?: CommunityCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * CommunityCountOutputType without action
   */
  export type CommunityCountOutputTypeCountMembersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CommunityMemberWhereInput
  }

  /**
   * CommunityCountOutputType without action
   */
  export type CommunityCountOutputTypeCountQueueItemsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ModerationItemWhereInput
  }


  /**
   * Count Type CommunityEventCountOutputType
   */

  export type CommunityEventCountOutputType = {
    rsvps: number
  }

  export type CommunityEventCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    rsvps?: boolean | CommunityEventCountOutputTypeCountRsvpsArgs
  }

  // Custom InputTypes
  /**
   * CommunityEventCountOutputType without action
   */
  export type CommunityEventCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityEventCountOutputType
     */
    select?: CommunityEventCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * CommunityEventCountOutputType without action
   */
  export type CommunityEventCountOutputTypeCountRsvpsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: EventRsvpWhereInput
  }


  /**
   * Models
   */

  /**
   * Model Community
   */

  export type AggregateCommunity = {
    _count: CommunityCountAggregateOutputType | null
    _min: CommunityMinAggregateOutputType | null
    _max: CommunityMaxAggregateOutputType | null
  }

  export type CommunityMinAggregateOutputType = {
    id: string | null
    slug: string | null
    name: string | null
    description: string | null
    ownerId: string | null
    createdAt: Date | null
  }

  export type CommunityMaxAggregateOutputType = {
    id: string | null
    slug: string | null
    name: string | null
    description: string | null
    ownerId: string | null
    createdAt: Date | null
  }

  export type CommunityCountAggregateOutputType = {
    id: number
    slug: number
    name: number
    description: number
    ownerId: number
    topics: number
    rules: number
    createdAt: number
    _all: number
  }


  export type CommunityMinAggregateInputType = {
    id?: true
    slug?: true
    name?: true
    description?: true
    ownerId?: true
    createdAt?: true
  }

  export type CommunityMaxAggregateInputType = {
    id?: true
    slug?: true
    name?: true
    description?: true
    ownerId?: true
    createdAt?: true
  }

  export type CommunityCountAggregateInputType = {
    id?: true
    slug?: true
    name?: true
    description?: true
    ownerId?: true
    topics?: true
    rules?: true
    createdAt?: true
    _all?: true
  }

  export type CommunityAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Community to aggregate.
     */
    where?: CommunityWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Communities to fetch.
     */
    orderBy?: CommunityOrderByWithRelationInput | CommunityOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CommunityWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Communities from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Communities.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Communities
    **/
    _count?: true | CommunityCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CommunityMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CommunityMaxAggregateInputType
  }

  export type GetCommunityAggregateType<T extends CommunityAggregateArgs> = {
        [P in keyof T & keyof AggregateCommunity]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCommunity[P]>
      : GetScalarType<T[P], AggregateCommunity[P]>
  }




  export type CommunityGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CommunityWhereInput
    orderBy?: CommunityOrderByWithAggregationInput | CommunityOrderByWithAggregationInput[]
    by: CommunityScalarFieldEnum[] | CommunityScalarFieldEnum
    having?: CommunityScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CommunityCountAggregateInputType | true
    _min?: CommunityMinAggregateInputType
    _max?: CommunityMaxAggregateInputType
  }

  export type CommunityGroupByOutputType = {
    id: string
    slug: string
    name: string
    description: string
    ownerId: string
    topics: string[]
    rules: string[]
    createdAt: Date
    _count: CommunityCountAggregateOutputType | null
    _min: CommunityMinAggregateOutputType | null
    _max: CommunityMaxAggregateOutputType | null
  }

  type GetCommunityGroupByPayload<T extends CommunityGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CommunityGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CommunityGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CommunityGroupByOutputType[P]>
            : GetScalarType<T[P], CommunityGroupByOutputType[P]>
        }
      >
    >


  export type CommunitySelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    slug?: boolean
    name?: boolean
    description?: boolean
    ownerId?: boolean
    topics?: boolean
    rules?: boolean
    createdAt?: boolean
    members?: boolean | Community$membersArgs<ExtArgs>
    queueItems?: boolean | Community$queueItemsArgs<ExtArgs>
    _count?: boolean | CommunityCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["community"]>

  export type CommunitySelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    slug?: boolean
    name?: boolean
    description?: boolean
    ownerId?: boolean
    topics?: boolean
    rules?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["community"]>

  export type CommunitySelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    slug?: boolean
    name?: boolean
    description?: boolean
    ownerId?: boolean
    topics?: boolean
    rules?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["community"]>

  export type CommunitySelectScalar = {
    id?: boolean
    slug?: boolean
    name?: boolean
    description?: boolean
    ownerId?: boolean
    topics?: boolean
    rules?: boolean
    createdAt?: boolean
  }

  export type CommunityOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "slug" | "name" | "description" | "ownerId" | "topics" | "rules" | "createdAt", ExtArgs["result"]["community"]>
  export type CommunityInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    members?: boolean | Community$membersArgs<ExtArgs>
    queueItems?: boolean | Community$queueItemsArgs<ExtArgs>
    _count?: boolean | CommunityCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type CommunityIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type CommunityIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $CommunityPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Community"
    objects: {
      members: Prisma.$CommunityMemberPayload<ExtArgs>[]
      queueItems: Prisma.$ModerationItemPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      slug: string
      name: string
      description: string
      ownerId: string
      topics: string[]
      rules: string[]
      createdAt: Date
    }, ExtArgs["result"]["community"]>
    composites: {}
  }

  type CommunityGetPayload<S extends boolean | null | undefined | CommunityDefaultArgs> = $Result.GetResult<Prisma.$CommunityPayload, S>

  type CommunityCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CommunityFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CommunityCountAggregateInputType | true
    }

  export interface CommunityDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Community'], meta: { name: 'Community' } }
    /**
     * Find zero or one Community that matches the filter.
     * @param {CommunityFindUniqueArgs} args - Arguments to find a Community
     * @example
     * // Get one Community
     * const community = await prisma.community.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CommunityFindUniqueArgs>(args: SelectSubset<T, CommunityFindUniqueArgs<ExtArgs>>): Prisma__CommunityClient<$Result.GetResult<Prisma.$CommunityPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Community that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CommunityFindUniqueOrThrowArgs} args - Arguments to find a Community
     * @example
     * // Get one Community
     * const community = await prisma.community.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CommunityFindUniqueOrThrowArgs>(args: SelectSubset<T, CommunityFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CommunityClient<$Result.GetResult<Prisma.$CommunityPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Community that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityFindFirstArgs} args - Arguments to find a Community
     * @example
     * // Get one Community
     * const community = await prisma.community.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CommunityFindFirstArgs>(args?: SelectSubset<T, CommunityFindFirstArgs<ExtArgs>>): Prisma__CommunityClient<$Result.GetResult<Prisma.$CommunityPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Community that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityFindFirstOrThrowArgs} args - Arguments to find a Community
     * @example
     * // Get one Community
     * const community = await prisma.community.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CommunityFindFirstOrThrowArgs>(args?: SelectSubset<T, CommunityFindFirstOrThrowArgs<ExtArgs>>): Prisma__CommunityClient<$Result.GetResult<Prisma.$CommunityPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Communities that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Communities
     * const communities = await prisma.community.findMany()
     * 
     * // Get first 10 Communities
     * const communities = await prisma.community.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const communityWithIdOnly = await prisma.community.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends CommunityFindManyArgs>(args?: SelectSubset<T, CommunityFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CommunityPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Community.
     * @param {CommunityCreateArgs} args - Arguments to create a Community.
     * @example
     * // Create one Community
     * const Community = await prisma.community.create({
     *   data: {
     *     // ... data to create a Community
     *   }
     * })
     * 
     */
    create<T extends CommunityCreateArgs>(args: SelectSubset<T, CommunityCreateArgs<ExtArgs>>): Prisma__CommunityClient<$Result.GetResult<Prisma.$CommunityPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Communities.
     * @param {CommunityCreateManyArgs} args - Arguments to create many Communities.
     * @example
     * // Create many Communities
     * const community = await prisma.community.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CommunityCreateManyArgs>(args?: SelectSubset<T, CommunityCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Communities and returns the data saved in the database.
     * @param {CommunityCreateManyAndReturnArgs} args - Arguments to create many Communities.
     * @example
     * // Create many Communities
     * const community = await prisma.community.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Communities and only return the `id`
     * const communityWithIdOnly = await prisma.community.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends CommunityCreateManyAndReturnArgs>(args?: SelectSubset<T, CommunityCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CommunityPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Community.
     * @param {CommunityDeleteArgs} args - Arguments to delete one Community.
     * @example
     * // Delete one Community
     * const Community = await prisma.community.delete({
     *   where: {
     *     // ... filter to delete one Community
     *   }
     * })
     * 
     */
    delete<T extends CommunityDeleteArgs>(args: SelectSubset<T, CommunityDeleteArgs<ExtArgs>>): Prisma__CommunityClient<$Result.GetResult<Prisma.$CommunityPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Community.
     * @param {CommunityUpdateArgs} args - Arguments to update one Community.
     * @example
     * // Update one Community
     * const community = await prisma.community.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CommunityUpdateArgs>(args: SelectSubset<T, CommunityUpdateArgs<ExtArgs>>): Prisma__CommunityClient<$Result.GetResult<Prisma.$CommunityPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Communities.
     * @param {CommunityDeleteManyArgs} args - Arguments to filter Communities to delete.
     * @example
     * // Delete a few Communities
     * const { count } = await prisma.community.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CommunityDeleteManyArgs>(args?: SelectSubset<T, CommunityDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Communities.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Communities
     * const community = await prisma.community.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CommunityUpdateManyArgs>(args: SelectSubset<T, CommunityUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Communities and returns the data updated in the database.
     * @param {CommunityUpdateManyAndReturnArgs} args - Arguments to update many Communities.
     * @example
     * // Update many Communities
     * const community = await prisma.community.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Communities and only return the `id`
     * const communityWithIdOnly = await prisma.community.updateManyAndReturn({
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
    updateManyAndReturn<T extends CommunityUpdateManyAndReturnArgs>(args: SelectSubset<T, CommunityUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CommunityPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Community.
     * @param {CommunityUpsertArgs} args - Arguments to update or create a Community.
     * @example
     * // Update or create a Community
     * const community = await prisma.community.upsert({
     *   create: {
     *     // ... data to create a Community
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Community we want to update
     *   }
     * })
     */
    upsert<T extends CommunityUpsertArgs>(args: SelectSubset<T, CommunityUpsertArgs<ExtArgs>>): Prisma__CommunityClient<$Result.GetResult<Prisma.$CommunityPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Communities.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityCountArgs} args - Arguments to filter Communities to count.
     * @example
     * // Count the number of Communities
     * const count = await prisma.community.count({
     *   where: {
     *     // ... the filter for the Communities we want to count
     *   }
     * })
    **/
    count<T extends CommunityCountArgs>(
      args?: Subset<T, CommunityCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CommunityCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Community.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends CommunityAggregateArgs>(args: Subset<T, CommunityAggregateArgs>): Prisma.PrismaPromise<GetCommunityAggregateType<T>>

    /**
     * Group by Community.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityGroupByArgs} args - Group by arguments.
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
      T extends CommunityGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CommunityGroupByArgs['orderBy'] }
        : { orderBy?: CommunityGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, CommunityGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCommunityGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Community model
   */
  readonly fields: CommunityFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Community.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CommunityClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    members<T extends Community$membersArgs<ExtArgs> = {}>(args?: Subset<T, Community$membersArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CommunityMemberPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    queueItems<T extends Community$queueItemsArgs<ExtArgs> = {}>(args?: Subset<T, Community$queueItemsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ModerationItemPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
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
   * Fields of the Community model
   */
  interface CommunityFieldRefs {
    readonly id: FieldRef<"Community", 'String'>
    readonly slug: FieldRef<"Community", 'String'>
    readonly name: FieldRef<"Community", 'String'>
    readonly description: FieldRef<"Community", 'String'>
    readonly ownerId: FieldRef<"Community", 'String'>
    readonly topics: FieldRef<"Community", 'String[]'>
    readonly rules: FieldRef<"Community", 'String[]'>
    readonly createdAt: FieldRef<"Community", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Community findUnique
   */
  export type CommunityFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Community
     */
    select?: CommunitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Community
     */
    omit?: CommunityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityInclude<ExtArgs> | null
    /**
     * Filter, which Community to fetch.
     */
    where: CommunityWhereUniqueInput
  }

  /**
   * Community findUniqueOrThrow
   */
  export type CommunityFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Community
     */
    select?: CommunitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Community
     */
    omit?: CommunityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityInclude<ExtArgs> | null
    /**
     * Filter, which Community to fetch.
     */
    where: CommunityWhereUniqueInput
  }

  /**
   * Community findFirst
   */
  export type CommunityFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Community
     */
    select?: CommunitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Community
     */
    omit?: CommunityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityInclude<ExtArgs> | null
    /**
     * Filter, which Community to fetch.
     */
    where?: CommunityWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Communities to fetch.
     */
    orderBy?: CommunityOrderByWithRelationInput | CommunityOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Communities.
     */
    cursor?: CommunityWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Communities from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Communities.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Communities.
     */
    distinct?: CommunityScalarFieldEnum | CommunityScalarFieldEnum[]
  }

  /**
   * Community findFirstOrThrow
   */
  export type CommunityFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Community
     */
    select?: CommunitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Community
     */
    omit?: CommunityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityInclude<ExtArgs> | null
    /**
     * Filter, which Community to fetch.
     */
    where?: CommunityWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Communities to fetch.
     */
    orderBy?: CommunityOrderByWithRelationInput | CommunityOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Communities.
     */
    cursor?: CommunityWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Communities from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Communities.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Communities.
     */
    distinct?: CommunityScalarFieldEnum | CommunityScalarFieldEnum[]
  }

  /**
   * Community findMany
   */
  export type CommunityFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Community
     */
    select?: CommunitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Community
     */
    omit?: CommunityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityInclude<ExtArgs> | null
    /**
     * Filter, which Communities to fetch.
     */
    where?: CommunityWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Communities to fetch.
     */
    orderBy?: CommunityOrderByWithRelationInput | CommunityOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Communities.
     */
    cursor?: CommunityWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Communities from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Communities.
     */
    skip?: number
    distinct?: CommunityScalarFieldEnum | CommunityScalarFieldEnum[]
  }

  /**
   * Community create
   */
  export type CommunityCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Community
     */
    select?: CommunitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Community
     */
    omit?: CommunityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityInclude<ExtArgs> | null
    /**
     * The data needed to create a Community.
     */
    data: XOR<CommunityCreateInput, CommunityUncheckedCreateInput>
  }

  /**
   * Community createMany
   */
  export type CommunityCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Communities.
     */
    data: CommunityCreateManyInput | CommunityCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Community createManyAndReturn
   */
  export type CommunityCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Community
     */
    select?: CommunitySelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Community
     */
    omit?: CommunityOmit<ExtArgs> | null
    /**
     * The data used to create many Communities.
     */
    data: CommunityCreateManyInput | CommunityCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Community update
   */
  export type CommunityUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Community
     */
    select?: CommunitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Community
     */
    omit?: CommunityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityInclude<ExtArgs> | null
    /**
     * The data needed to update a Community.
     */
    data: XOR<CommunityUpdateInput, CommunityUncheckedUpdateInput>
    /**
     * Choose, which Community to update.
     */
    where: CommunityWhereUniqueInput
  }

  /**
   * Community updateMany
   */
  export type CommunityUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Communities.
     */
    data: XOR<CommunityUpdateManyMutationInput, CommunityUncheckedUpdateManyInput>
    /**
     * Filter which Communities to update
     */
    where?: CommunityWhereInput
    /**
     * Limit how many Communities to update.
     */
    limit?: number
  }

  /**
   * Community updateManyAndReturn
   */
  export type CommunityUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Community
     */
    select?: CommunitySelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Community
     */
    omit?: CommunityOmit<ExtArgs> | null
    /**
     * The data used to update Communities.
     */
    data: XOR<CommunityUpdateManyMutationInput, CommunityUncheckedUpdateManyInput>
    /**
     * Filter which Communities to update
     */
    where?: CommunityWhereInput
    /**
     * Limit how many Communities to update.
     */
    limit?: number
  }

  /**
   * Community upsert
   */
  export type CommunityUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Community
     */
    select?: CommunitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Community
     */
    omit?: CommunityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityInclude<ExtArgs> | null
    /**
     * The filter to search for the Community to update in case it exists.
     */
    where: CommunityWhereUniqueInput
    /**
     * In case the Community found by the `where` argument doesn't exist, create a new Community with this data.
     */
    create: XOR<CommunityCreateInput, CommunityUncheckedCreateInput>
    /**
     * In case the Community was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CommunityUpdateInput, CommunityUncheckedUpdateInput>
  }

  /**
   * Community delete
   */
  export type CommunityDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Community
     */
    select?: CommunitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Community
     */
    omit?: CommunityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityInclude<ExtArgs> | null
    /**
     * Filter which Community to delete.
     */
    where: CommunityWhereUniqueInput
  }

  /**
   * Community deleteMany
   */
  export type CommunityDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Communities to delete
     */
    where?: CommunityWhereInput
    /**
     * Limit how many Communities to delete.
     */
    limit?: number
  }

  /**
   * Community.members
   */
  export type Community$membersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityMember
     */
    select?: CommunityMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityMember
     */
    omit?: CommunityMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityMemberInclude<ExtArgs> | null
    where?: CommunityMemberWhereInput
    orderBy?: CommunityMemberOrderByWithRelationInput | CommunityMemberOrderByWithRelationInput[]
    cursor?: CommunityMemberWhereUniqueInput
    take?: number
    skip?: number
    distinct?: CommunityMemberScalarFieldEnum | CommunityMemberScalarFieldEnum[]
  }

  /**
   * Community.queueItems
   */
  export type Community$queueItemsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ModerationItem
     */
    select?: ModerationItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ModerationItem
     */
    omit?: ModerationItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ModerationItemInclude<ExtArgs> | null
    where?: ModerationItemWhereInput
    orderBy?: ModerationItemOrderByWithRelationInput | ModerationItemOrderByWithRelationInput[]
    cursor?: ModerationItemWhereUniqueInput
    take?: number
    skip?: number
    distinct?: ModerationItemScalarFieldEnum | ModerationItemScalarFieldEnum[]
  }

  /**
   * Community without action
   */
  export type CommunityDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Community
     */
    select?: CommunitySelect<ExtArgs> | null
    /**
     * Omit specific fields from the Community
     */
    omit?: CommunityOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityInclude<ExtArgs> | null
  }


  /**
   * Model CommunityMember
   */

  export type AggregateCommunityMember = {
    _count: CommunityMemberCountAggregateOutputType | null
    _min: CommunityMemberMinAggregateOutputType | null
    _max: CommunityMemberMaxAggregateOutputType | null
  }

  export type CommunityMemberMinAggregateOutputType = {
    communityId: string | null
    userId: string | null
    role: string | null
    joinedAt: Date | null
  }

  export type CommunityMemberMaxAggregateOutputType = {
    communityId: string | null
    userId: string | null
    role: string | null
    joinedAt: Date | null
  }

  export type CommunityMemberCountAggregateOutputType = {
    communityId: number
    userId: number
    role: number
    joinedAt: number
    _all: number
  }


  export type CommunityMemberMinAggregateInputType = {
    communityId?: true
    userId?: true
    role?: true
    joinedAt?: true
  }

  export type CommunityMemberMaxAggregateInputType = {
    communityId?: true
    userId?: true
    role?: true
    joinedAt?: true
  }

  export type CommunityMemberCountAggregateInputType = {
    communityId?: true
    userId?: true
    role?: true
    joinedAt?: true
    _all?: true
  }

  export type CommunityMemberAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CommunityMember to aggregate.
     */
    where?: CommunityMemberWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CommunityMembers to fetch.
     */
    orderBy?: CommunityMemberOrderByWithRelationInput | CommunityMemberOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CommunityMemberWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CommunityMembers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CommunityMembers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned CommunityMembers
    **/
    _count?: true | CommunityMemberCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CommunityMemberMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CommunityMemberMaxAggregateInputType
  }

  export type GetCommunityMemberAggregateType<T extends CommunityMemberAggregateArgs> = {
        [P in keyof T & keyof AggregateCommunityMember]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCommunityMember[P]>
      : GetScalarType<T[P], AggregateCommunityMember[P]>
  }




  export type CommunityMemberGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CommunityMemberWhereInput
    orderBy?: CommunityMemberOrderByWithAggregationInput | CommunityMemberOrderByWithAggregationInput[]
    by: CommunityMemberScalarFieldEnum[] | CommunityMemberScalarFieldEnum
    having?: CommunityMemberScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CommunityMemberCountAggregateInputType | true
    _min?: CommunityMemberMinAggregateInputType
    _max?: CommunityMemberMaxAggregateInputType
  }

  export type CommunityMemberGroupByOutputType = {
    communityId: string
    userId: string
    role: string
    joinedAt: Date
    _count: CommunityMemberCountAggregateOutputType | null
    _min: CommunityMemberMinAggregateOutputType | null
    _max: CommunityMemberMaxAggregateOutputType | null
  }

  type GetCommunityMemberGroupByPayload<T extends CommunityMemberGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CommunityMemberGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CommunityMemberGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CommunityMemberGroupByOutputType[P]>
            : GetScalarType<T[P], CommunityMemberGroupByOutputType[P]>
        }
      >
    >


  export type CommunityMemberSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    communityId?: boolean
    userId?: boolean
    role?: boolean
    joinedAt?: boolean
    community?: boolean | CommunityDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["communityMember"]>

  export type CommunityMemberSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    communityId?: boolean
    userId?: boolean
    role?: boolean
    joinedAt?: boolean
    community?: boolean | CommunityDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["communityMember"]>

  export type CommunityMemberSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    communityId?: boolean
    userId?: boolean
    role?: boolean
    joinedAt?: boolean
    community?: boolean | CommunityDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["communityMember"]>

  export type CommunityMemberSelectScalar = {
    communityId?: boolean
    userId?: boolean
    role?: boolean
    joinedAt?: boolean
  }

  export type CommunityMemberOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"communityId" | "userId" | "role" | "joinedAt", ExtArgs["result"]["communityMember"]>
  export type CommunityMemberInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    community?: boolean | CommunityDefaultArgs<ExtArgs>
  }
  export type CommunityMemberIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    community?: boolean | CommunityDefaultArgs<ExtArgs>
  }
  export type CommunityMemberIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    community?: boolean | CommunityDefaultArgs<ExtArgs>
  }

  export type $CommunityMemberPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "CommunityMember"
    objects: {
      community: Prisma.$CommunityPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      communityId: string
      userId: string
      role: string
      joinedAt: Date
    }, ExtArgs["result"]["communityMember"]>
    composites: {}
  }

  type CommunityMemberGetPayload<S extends boolean | null | undefined | CommunityMemberDefaultArgs> = $Result.GetResult<Prisma.$CommunityMemberPayload, S>

  type CommunityMemberCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CommunityMemberFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CommunityMemberCountAggregateInputType | true
    }

  export interface CommunityMemberDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['CommunityMember'], meta: { name: 'CommunityMember' } }
    /**
     * Find zero or one CommunityMember that matches the filter.
     * @param {CommunityMemberFindUniqueArgs} args - Arguments to find a CommunityMember
     * @example
     * // Get one CommunityMember
     * const communityMember = await prisma.communityMember.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CommunityMemberFindUniqueArgs>(args: SelectSubset<T, CommunityMemberFindUniqueArgs<ExtArgs>>): Prisma__CommunityMemberClient<$Result.GetResult<Prisma.$CommunityMemberPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one CommunityMember that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CommunityMemberFindUniqueOrThrowArgs} args - Arguments to find a CommunityMember
     * @example
     * // Get one CommunityMember
     * const communityMember = await prisma.communityMember.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CommunityMemberFindUniqueOrThrowArgs>(args: SelectSubset<T, CommunityMemberFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CommunityMemberClient<$Result.GetResult<Prisma.$CommunityMemberPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CommunityMember that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityMemberFindFirstArgs} args - Arguments to find a CommunityMember
     * @example
     * // Get one CommunityMember
     * const communityMember = await prisma.communityMember.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CommunityMemberFindFirstArgs>(args?: SelectSubset<T, CommunityMemberFindFirstArgs<ExtArgs>>): Prisma__CommunityMemberClient<$Result.GetResult<Prisma.$CommunityMemberPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CommunityMember that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityMemberFindFirstOrThrowArgs} args - Arguments to find a CommunityMember
     * @example
     * // Get one CommunityMember
     * const communityMember = await prisma.communityMember.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CommunityMemberFindFirstOrThrowArgs>(args?: SelectSubset<T, CommunityMemberFindFirstOrThrowArgs<ExtArgs>>): Prisma__CommunityMemberClient<$Result.GetResult<Prisma.$CommunityMemberPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more CommunityMembers that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityMemberFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all CommunityMembers
     * const communityMembers = await prisma.communityMember.findMany()
     * 
     * // Get first 10 CommunityMembers
     * const communityMembers = await prisma.communityMember.findMany({ take: 10 })
     * 
     * // Only select the `communityId`
     * const communityMemberWithCommunityIdOnly = await prisma.communityMember.findMany({ select: { communityId: true } })
     * 
     */
    findMany<T extends CommunityMemberFindManyArgs>(args?: SelectSubset<T, CommunityMemberFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CommunityMemberPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a CommunityMember.
     * @param {CommunityMemberCreateArgs} args - Arguments to create a CommunityMember.
     * @example
     * // Create one CommunityMember
     * const CommunityMember = await prisma.communityMember.create({
     *   data: {
     *     // ... data to create a CommunityMember
     *   }
     * })
     * 
     */
    create<T extends CommunityMemberCreateArgs>(args: SelectSubset<T, CommunityMemberCreateArgs<ExtArgs>>): Prisma__CommunityMemberClient<$Result.GetResult<Prisma.$CommunityMemberPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many CommunityMembers.
     * @param {CommunityMemberCreateManyArgs} args - Arguments to create many CommunityMembers.
     * @example
     * // Create many CommunityMembers
     * const communityMember = await prisma.communityMember.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CommunityMemberCreateManyArgs>(args?: SelectSubset<T, CommunityMemberCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many CommunityMembers and returns the data saved in the database.
     * @param {CommunityMemberCreateManyAndReturnArgs} args - Arguments to create many CommunityMembers.
     * @example
     * // Create many CommunityMembers
     * const communityMember = await prisma.communityMember.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many CommunityMembers and only return the `communityId`
     * const communityMemberWithCommunityIdOnly = await prisma.communityMember.createManyAndReturn({
     *   select: { communityId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends CommunityMemberCreateManyAndReturnArgs>(args?: SelectSubset<T, CommunityMemberCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CommunityMemberPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a CommunityMember.
     * @param {CommunityMemberDeleteArgs} args - Arguments to delete one CommunityMember.
     * @example
     * // Delete one CommunityMember
     * const CommunityMember = await prisma.communityMember.delete({
     *   where: {
     *     // ... filter to delete one CommunityMember
     *   }
     * })
     * 
     */
    delete<T extends CommunityMemberDeleteArgs>(args: SelectSubset<T, CommunityMemberDeleteArgs<ExtArgs>>): Prisma__CommunityMemberClient<$Result.GetResult<Prisma.$CommunityMemberPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one CommunityMember.
     * @param {CommunityMemberUpdateArgs} args - Arguments to update one CommunityMember.
     * @example
     * // Update one CommunityMember
     * const communityMember = await prisma.communityMember.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CommunityMemberUpdateArgs>(args: SelectSubset<T, CommunityMemberUpdateArgs<ExtArgs>>): Prisma__CommunityMemberClient<$Result.GetResult<Prisma.$CommunityMemberPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more CommunityMembers.
     * @param {CommunityMemberDeleteManyArgs} args - Arguments to filter CommunityMembers to delete.
     * @example
     * // Delete a few CommunityMembers
     * const { count } = await prisma.communityMember.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CommunityMemberDeleteManyArgs>(args?: SelectSubset<T, CommunityMemberDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CommunityMembers.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityMemberUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many CommunityMembers
     * const communityMember = await prisma.communityMember.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CommunityMemberUpdateManyArgs>(args: SelectSubset<T, CommunityMemberUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CommunityMembers and returns the data updated in the database.
     * @param {CommunityMemberUpdateManyAndReturnArgs} args - Arguments to update many CommunityMembers.
     * @example
     * // Update many CommunityMembers
     * const communityMember = await prisma.communityMember.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more CommunityMembers and only return the `communityId`
     * const communityMemberWithCommunityIdOnly = await prisma.communityMember.updateManyAndReturn({
     *   select: { communityId: true },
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
    updateManyAndReturn<T extends CommunityMemberUpdateManyAndReturnArgs>(args: SelectSubset<T, CommunityMemberUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CommunityMemberPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one CommunityMember.
     * @param {CommunityMemberUpsertArgs} args - Arguments to update or create a CommunityMember.
     * @example
     * // Update or create a CommunityMember
     * const communityMember = await prisma.communityMember.upsert({
     *   create: {
     *     // ... data to create a CommunityMember
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the CommunityMember we want to update
     *   }
     * })
     */
    upsert<T extends CommunityMemberUpsertArgs>(args: SelectSubset<T, CommunityMemberUpsertArgs<ExtArgs>>): Prisma__CommunityMemberClient<$Result.GetResult<Prisma.$CommunityMemberPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of CommunityMembers.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityMemberCountArgs} args - Arguments to filter CommunityMembers to count.
     * @example
     * // Count the number of CommunityMembers
     * const count = await prisma.communityMember.count({
     *   where: {
     *     // ... the filter for the CommunityMembers we want to count
     *   }
     * })
    **/
    count<T extends CommunityMemberCountArgs>(
      args?: Subset<T, CommunityMemberCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CommunityMemberCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a CommunityMember.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityMemberAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends CommunityMemberAggregateArgs>(args: Subset<T, CommunityMemberAggregateArgs>): Prisma.PrismaPromise<GetCommunityMemberAggregateType<T>>

    /**
     * Group by CommunityMember.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityMemberGroupByArgs} args - Group by arguments.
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
      T extends CommunityMemberGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CommunityMemberGroupByArgs['orderBy'] }
        : { orderBy?: CommunityMemberGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, CommunityMemberGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCommunityMemberGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the CommunityMember model
   */
  readonly fields: CommunityMemberFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for CommunityMember.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CommunityMemberClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    community<T extends CommunityDefaultArgs<ExtArgs> = {}>(args?: Subset<T, CommunityDefaultArgs<ExtArgs>>): Prisma__CommunityClient<$Result.GetResult<Prisma.$CommunityPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the CommunityMember model
   */
  interface CommunityMemberFieldRefs {
    readonly communityId: FieldRef<"CommunityMember", 'String'>
    readonly userId: FieldRef<"CommunityMember", 'String'>
    readonly role: FieldRef<"CommunityMember", 'String'>
    readonly joinedAt: FieldRef<"CommunityMember", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * CommunityMember findUnique
   */
  export type CommunityMemberFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityMember
     */
    select?: CommunityMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityMember
     */
    omit?: CommunityMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityMemberInclude<ExtArgs> | null
    /**
     * Filter, which CommunityMember to fetch.
     */
    where: CommunityMemberWhereUniqueInput
  }

  /**
   * CommunityMember findUniqueOrThrow
   */
  export type CommunityMemberFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityMember
     */
    select?: CommunityMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityMember
     */
    omit?: CommunityMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityMemberInclude<ExtArgs> | null
    /**
     * Filter, which CommunityMember to fetch.
     */
    where: CommunityMemberWhereUniqueInput
  }

  /**
   * CommunityMember findFirst
   */
  export type CommunityMemberFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityMember
     */
    select?: CommunityMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityMember
     */
    omit?: CommunityMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityMemberInclude<ExtArgs> | null
    /**
     * Filter, which CommunityMember to fetch.
     */
    where?: CommunityMemberWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CommunityMembers to fetch.
     */
    orderBy?: CommunityMemberOrderByWithRelationInput | CommunityMemberOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CommunityMembers.
     */
    cursor?: CommunityMemberWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CommunityMembers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CommunityMembers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CommunityMembers.
     */
    distinct?: CommunityMemberScalarFieldEnum | CommunityMemberScalarFieldEnum[]
  }

  /**
   * CommunityMember findFirstOrThrow
   */
  export type CommunityMemberFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityMember
     */
    select?: CommunityMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityMember
     */
    omit?: CommunityMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityMemberInclude<ExtArgs> | null
    /**
     * Filter, which CommunityMember to fetch.
     */
    where?: CommunityMemberWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CommunityMembers to fetch.
     */
    orderBy?: CommunityMemberOrderByWithRelationInput | CommunityMemberOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CommunityMembers.
     */
    cursor?: CommunityMemberWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CommunityMembers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CommunityMembers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CommunityMembers.
     */
    distinct?: CommunityMemberScalarFieldEnum | CommunityMemberScalarFieldEnum[]
  }

  /**
   * CommunityMember findMany
   */
  export type CommunityMemberFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityMember
     */
    select?: CommunityMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityMember
     */
    omit?: CommunityMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityMemberInclude<ExtArgs> | null
    /**
     * Filter, which CommunityMembers to fetch.
     */
    where?: CommunityMemberWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CommunityMembers to fetch.
     */
    orderBy?: CommunityMemberOrderByWithRelationInput | CommunityMemberOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing CommunityMembers.
     */
    cursor?: CommunityMemberWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CommunityMembers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CommunityMembers.
     */
    skip?: number
    distinct?: CommunityMemberScalarFieldEnum | CommunityMemberScalarFieldEnum[]
  }

  /**
   * CommunityMember create
   */
  export type CommunityMemberCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityMember
     */
    select?: CommunityMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityMember
     */
    omit?: CommunityMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityMemberInclude<ExtArgs> | null
    /**
     * The data needed to create a CommunityMember.
     */
    data: XOR<CommunityMemberCreateInput, CommunityMemberUncheckedCreateInput>
  }

  /**
   * CommunityMember createMany
   */
  export type CommunityMemberCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many CommunityMembers.
     */
    data: CommunityMemberCreateManyInput | CommunityMemberCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CommunityMember createManyAndReturn
   */
  export type CommunityMemberCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityMember
     */
    select?: CommunityMemberSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityMember
     */
    omit?: CommunityMemberOmit<ExtArgs> | null
    /**
     * The data used to create many CommunityMembers.
     */
    data: CommunityMemberCreateManyInput | CommunityMemberCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityMemberIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * CommunityMember update
   */
  export type CommunityMemberUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityMember
     */
    select?: CommunityMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityMember
     */
    omit?: CommunityMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityMemberInclude<ExtArgs> | null
    /**
     * The data needed to update a CommunityMember.
     */
    data: XOR<CommunityMemberUpdateInput, CommunityMemberUncheckedUpdateInput>
    /**
     * Choose, which CommunityMember to update.
     */
    where: CommunityMemberWhereUniqueInput
  }

  /**
   * CommunityMember updateMany
   */
  export type CommunityMemberUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update CommunityMembers.
     */
    data: XOR<CommunityMemberUpdateManyMutationInput, CommunityMemberUncheckedUpdateManyInput>
    /**
     * Filter which CommunityMembers to update
     */
    where?: CommunityMemberWhereInput
    /**
     * Limit how many CommunityMembers to update.
     */
    limit?: number
  }

  /**
   * CommunityMember updateManyAndReturn
   */
  export type CommunityMemberUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityMember
     */
    select?: CommunityMemberSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityMember
     */
    omit?: CommunityMemberOmit<ExtArgs> | null
    /**
     * The data used to update CommunityMembers.
     */
    data: XOR<CommunityMemberUpdateManyMutationInput, CommunityMemberUncheckedUpdateManyInput>
    /**
     * Filter which CommunityMembers to update
     */
    where?: CommunityMemberWhereInput
    /**
     * Limit how many CommunityMembers to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityMemberIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * CommunityMember upsert
   */
  export type CommunityMemberUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityMember
     */
    select?: CommunityMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityMember
     */
    omit?: CommunityMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityMemberInclude<ExtArgs> | null
    /**
     * The filter to search for the CommunityMember to update in case it exists.
     */
    where: CommunityMemberWhereUniqueInput
    /**
     * In case the CommunityMember found by the `where` argument doesn't exist, create a new CommunityMember with this data.
     */
    create: XOR<CommunityMemberCreateInput, CommunityMemberUncheckedCreateInput>
    /**
     * In case the CommunityMember was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CommunityMemberUpdateInput, CommunityMemberUncheckedUpdateInput>
  }

  /**
   * CommunityMember delete
   */
  export type CommunityMemberDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityMember
     */
    select?: CommunityMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityMember
     */
    omit?: CommunityMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityMemberInclude<ExtArgs> | null
    /**
     * Filter which CommunityMember to delete.
     */
    where: CommunityMemberWhereUniqueInput
  }

  /**
   * CommunityMember deleteMany
   */
  export type CommunityMemberDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CommunityMembers to delete
     */
    where?: CommunityMemberWhereInput
    /**
     * Limit how many CommunityMembers to delete.
     */
    limit?: number
  }

  /**
   * CommunityMember without action
   */
  export type CommunityMemberDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityMember
     */
    select?: CommunityMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityMember
     */
    omit?: CommunityMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityMemberInclude<ExtArgs> | null
  }


  /**
   * Model ModerationItem
   */

  export type AggregateModerationItem = {
    _count: ModerationItemCountAggregateOutputType | null
    _min: ModerationItemMinAggregateOutputType | null
    _max: ModerationItemMaxAggregateOutputType | null
  }

  export type ModerationItemMinAggregateOutputType = {
    id: string | null
    communityId: string | null
    reporterId: string | null
    targetType: string | null
    targetId: string | null
    reason: string | null
    status: string | null
    resolvedBy: string | null
    note: string | null
    createdAt: Date | null
    resolvedAt: Date | null
  }

  export type ModerationItemMaxAggregateOutputType = {
    id: string | null
    communityId: string | null
    reporterId: string | null
    targetType: string | null
    targetId: string | null
    reason: string | null
    status: string | null
    resolvedBy: string | null
    note: string | null
    createdAt: Date | null
    resolvedAt: Date | null
  }

  export type ModerationItemCountAggregateOutputType = {
    id: number
    communityId: number
    reporterId: number
    targetType: number
    targetId: number
    reason: number
    status: number
    resolvedBy: number
    note: number
    createdAt: number
    resolvedAt: number
    _all: number
  }


  export type ModerationItemMinAggregateInputType = {
    id?: true
    communityId?: true
    reporterId?: true
    targetType?: true
    targetId?: true
    reason?: true
    status?: true
    resolvedBy?: true
    note?: true
    createdAt?: true
    resolvedAt?: true
  }

  export type ModerationItemMaxAggregateInputType = {
    id?: true
    communityId?: true
    reporterId?: true
    targetType?: true
    targetId?: true
    reason?: true
    status?: true
    resolvedBy?: true
    note?: true
    createdAt?: true
    resolvedAt?: true
  }

  export type ModerationItemCountAggregateInputType = {
    id?: true
    communityId?: true
    reporterId?: true
    targetType?: true
    targetId?: true
    reason?: true
    status?: true
    resolvedBy?: true
    note?: true
    createdAt?: true
    resolvedAt?: true
    _all?: true
  }

  export type ModerationItemAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ModerationItem to aggregate.
     */
    where?: ModerationItemWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ModerationItems to fetch.
     */
    orderBy?: ModerationItemOrderByWithRelationInput | ModerationItemOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ModerationItemWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ModerationItems from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ModerationItems.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned ModerationItems
    **/
    _count?: true | ModerationItemCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ModerationItemMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ModerationItemMaxAggregateInputType
  }

  export type GetModerationItemAggregateType<T extends ModerationItemAggregateArgs> = {
        [P in keyof T & keyof AggregateModerationItem]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateModerationItem[P]>
      : GetScalarType<T[P], AggregateModerationItem[P]>
  }




  export type ModerationItemGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ModerationItemWhereInput
    orderBy?: ModerationItemOrderByWithAggregationInput | ModerationItemOrderByWithAggregationInput[]
    by: ModerationItemScalarFieldEnum[] | ModerationItemScalarFieldEnum
    having?: ModerationItemScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ModerationItemCountAggregateInputType | true
    _min?: ModerationItemMinAggregateInputType
    _max?: ModerationItemMaxAggregateInputType
  }

  export type ModerationItemGroupByOutputType = {
    id: string
    communityId: string
    reporterId: string
    targetType: string
    targetId: string
    reason: string
    status: string
    resolvedBy: string | null
    note: string | null
    createdAt: Date
    resolvedAt: Date | null
    _count: ModerationItemCountAggregateOutputType | null
    _min: ModerationItemMinAggregateOutputType | null
    _max: ModerationItemMaxAggregateOutputType | null
  }

  type GetModerationItemGroupByPayload<T extends ModerationItemGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ModerationItemGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ModerationItemGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ModerationItemGroupByOutputType[P]>
            : GetScalarType<T[P], ModerationItemGroupByOutputType[P]>
        }
      >
    >


  export type ModerationItemSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    communityId?: boolean
    reporterId?: boolean
    targetType?: boolean
    targetId?: boolean
    reason?: boolean
    status?: boolean
    resolvedBy?: boolean
    note?: boolean
    createdAt?: boolean
    resolvedAt?: boolean
    community?: boolean | CommunityDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["moderationItem"]>

  export type ModerationItemSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    communityId?: boolean
    reporterId?: boolean
    targetType?: boolean
    targetId?: boolean
    reason?: boolean
    status?: boolean
    resolvedBy?: boolean
    note?: boolean
    createdAt?: boolean
    resolvedAt?: boolean
    community?: boolean | CommunityDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["moderationItem"]>

  export type ModerationItemSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    communityId?: boolean
    reporterId?: boolean
    targetType?: boolean
    targetId?: boolean
    reason?: boolean
    status?: boolean
    resolvedBy?: boolean
    note?: boolean
    createdAt?: boolean
    resolvedAt?: boolean
    community?: boolean | CommunityDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["moderationItem"]>

  export type ModerationItemSelectScalar = {
    id?: boolean
    communityId?: boolean
    reporterId?: boolean
    targetType?: boolean
    targetId?: boolean
    reason?: boolean
    status?: boolean
    resolvedBy?: boolean
    note?: boolean
    createdAt?: boolean
    resolvedAt?: boolean
  }

  export type ModerationItemOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "communityId" | "reporterId" | "targetType" | "targetId" | "reason" | "status" | "resolvedBy" | "note" | "createdAt" | "resolvedAt", ExtArgs["result"]["moderationItem"]>
  export type ModerationItemInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    community?: boolean | CommunityDefaultArgs<ExtArgs>
  }
  export type ModerationItemIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    community?: boolean | CommunityDefaultArgs<ExtArgs>
  }
  export type ModerationItemIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    community?: boolean | CommunityDefaultArgs<ExtArgs>
  }

  export type $ModerationItemPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "ModerationItem"
    objects: {
      community: Prisma.$CommunityPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      communityId: string
      reporterId: string
      targetType: string
      targetId: string
      reason: string
      status: string
      resolvedBy: string | null
      note: string | null
      createdAt: Date
      resolvedAt: Date | null
    }, ExtArgs["result"]["moderationItem"]>
    composites: {}
  }

  type ModerationItemGetPayload<S extends boolean | null | undefined | ModerationItemDefaultArgs> = $Result.GetResult<Prisma.$ModerationItemPayload, S>

  type ModerationItemCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ModerationItemFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ModerationItemCountAggregateInputType | true
    }

  export interface ModerationItemDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['ModerationItem'], meta: { name: 'ModerationItem' } }
    /**
     * Find zero or one ModerationItem that matches the filter.
     * @param {ModerationItemFindUniqueArgs} args - Arguments to find a ModerationItem
     * @example
     * // Get one ModerationItem
     * const moderationItem = await prisma.moderationItem.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ModerationItemFindUniqueArgs>(args: SelectSubset<T, ModerationItemFindUniqueArgs<ExtArgs>>): Prisma__ModerationItemClient<$Result.GetResult<Prisma.$ModerationItemPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one ModerationItem that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ModerationItemFindUniqueOrThrowArgs} args - Arguments to find a ModerationItem
     * @example
     * // Get one ModerationItem
     * const moderationItem = await prisma.moderationItem.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ModerationItemFindUniqueOrThrowArgs>(args: SelectSubset<T, ModerationItemFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ModerationItemClient<$Result.GetResult<Prisma.$ModerationItemPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ModerationItem that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ModerationItemFindFirstArgs} args - Arguments to find a ModerationItem
     * @example
     * // Get one ModerationItem
     * const moderationItem = await prisma.moderationItem.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ModerationItemFindFirstArgs>(args?: SelectSubset<T, ModerationItemFindFirstArgs<ExtArgs>>): Prisma__ModerationItemClient<$Result.GetResult<Prisma.$ModerationItemPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first ModerationItem that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ModerationItemFindFirstOrThrowArgs} args - Arguments to find a ModerationItem
     * @example
     * // Get one ModerationItem
     * const moderationItem = await prisma.moderationItem.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ModerationItemFindFirstOrThrowArgs>(args?: SelectSubset<T, ModerationItemFindFirstOrThrowArgs<ExtArgs>>): Prisma__ModerationItemClient<$Result.GetResult<Prisma.$ModerationItemPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more ModerationItems that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ModerationItemFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ModerationItems
     * const moderationItems = await prisma.moderationItem.findMany()
     * 
     * // Get first 10 ModerationItems
     * const moderationItems = await prisma.moderationItem.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const moderationItemWithIdOnly = await prisma.moderationItem.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends ModerationItemFindManyArgs>(args?: SelectSubset<T, ModerationItemFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ModerationItemPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a ModerationItem.
     * @param {ModerationItemCreateArgs} args - Arguments to create a ModerationItem.
     * @example
     * // Create one ModerationItem
     * const ModerationItem = await prisma.moderationItem.create({
     *   data: {
     *     // ... data to create a ModerationItem
     *   }
     * })
     * 
     */
    create<T extends ModerationItemCreateArgs>(args: SelectSubset<T, ModerationItemCreateArgs<ExtArgs>>): Prisma__ModerationItemClient<$Result.GetResult<Prisma.$ModerationItemPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many ModerationItems.
     * @param {ModerationItemCreateManyArgs} args - Arguments to create many ModerationItems.
     * @example
     * // Create many ModerationItems
     * const moderationItem = await prisma.moderationItem.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ModerationItemCreateManyArgs>(args?: SelectSubset<T, ModerationItemCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many ModerationItems and returns the data saved in the database.
     * @param {ModerationItemCreateManyAndReturnArgs} args - Arguments to create many ModerationItems.
     * @example
     * // Create many ModerationItems
     * const moderationItem = await prisma.moderationItem.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many ModerationItems and only return the `id`
     * const moderationItemWithIdOnly = await prisma.moderationItem.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ModerationItemCreateManyAndReturnArgs>(args?: SelectSubset<T, ModerationItemCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ModerationItemPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a ModerationItem.
     * @param {ModerationItemDeleteArgs} args - Arguments to delete one ModerationItem.
     * @example
     * // Delete one ModerationItem
     * const ModerationItem = await prisma.moderationItem.delete({
     *   where: {
     *     // ... filter to delete one ModerationItem
     *   }
     * })
     * 
     */
    delete<T extends ModerationItemDeleteArgs>(args: SelectSubset<T, ModerationItemDeleteArgs<ExtArgs>>): Prisma__ModerationItemClient<$Result.GetResult<Prisma.$ModerationItemPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one ModerationItem.
     * @param {ModerationItemUpdateArgs} args - Arguments to update one ModerationItem.
     * @example
     * // Update one ModerationItem
     * const moderationItem = await prisma.moderationItem.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ModerationItemUpdateArgs>(args: SelectSubset<T, ModerationItemUpdateArgs<ExtArgs>>): Prisma__ModerationItemClient<$Result.GetResult<Prisma.$ModerationItemPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more ModerationItems.
     * @param {ModerationItemDeleteManyArgs} args - Arguments to filter ModerationItems to delete.
     * @example
     * // Delete a few ModerationItems
     * const { count } = await prisma.moderationItem.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ModerationItemDeleteManyArgs>(args?: SelectSubset<T, ModerationItemDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ModerationItems.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ModerationItemUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ModerationItems
     * const moderationItem = await prisma.moderationItem.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ModerationItemUpdateManyArgs>(args: SelectSubset<T, ModerationItemUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more ModerationItems and returns the data updated in the database.
     * @param {ModerationItemUpdateManyAndReturnArgs} args - Arguments to update many ModerationItems.
     * @example
     * // Update many ModerationItems
     * const moderationItem = await prisma.moderationItem.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more ModerationItems and only return the `id`
     * const moderationItemWithIdOnly = await prisma.moderationItem.updateManyAndReturn({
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
    updateManyAndReturn<T extends ModerationItemUpdateManyAndReturnArgs>(args: SelectSubset<T, ModerationItemUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ModerationItemPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one ModerationItem.
     * @param {ModerationItemUpsertArgs} args - Arguments to update or create a ModerationItem.
     * @example
     * // Update or create a ModerationItem
     * const moderationItem = await prisma.moderationItem.upsert({
     *   create: {
     *     // ... data to create a ModerationItem
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ModerationItem we want to update
     *   }
     * })
     */
    upsert<T extends ModerationItemUpsertArgs>(args: SelectSubset<T, ModerationItemUpsertArgs<ExtArgs>>): Prisma__ModerationItemClient<$Result.GetResult<Prisma.$ModerationItemPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of ModerationItems.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ModerationItemCountArgs} args - Arguments to filter ModerationItems to count.
     * @example
     * // Count the number of ModerationItems
     * const count = await prisma.moderationItem.count({
     *   where: {
     *     // ... the filter for the ModerationItems we want to count
     *   }
     * })
    **/
    count<T extends ModerationItemCountArgs>(
      args?: Subset<T, ModerationItemCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ModerationItemCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a ModerationItem.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ModerationItemAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends ModerationItemAggregateArgs>(args: Subset<T, ModerationItemAggregateArgs>): Prisma.PrismaPromise<GetModerationItemAggregateType<T>>

    /**
     * Group by ModerationItem.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ModerationItemGroupByArgs} args - Group by arguments.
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
      T extends ModerationItemGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ModerationItemGroupByArgs['orderBy'] }
        : { orderBy?: ModerationItemGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, ModerationItemGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetModerationItemGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the ModerationItem model
   */
  readonly fields: ModerationItemFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for ModerationItem.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ModerationItemClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    community<T extends CommunityDefaultArgs<ExtArgs> = {}>(args?: Subset<T, CommunityDefaultArgs<ExtArgs>>): Prisma__CommunityClient<$Result.GetResult<Prisma.$CommunityPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the ModerationItem model
   */
  interface ModerationItemFieldRefs {
    readonly id: FieldRef<"ModerationItem", 'String'>
    readonly communityId: FieldRef<"ModerationItem", 'String'>
    readonly reporterId: FieldRef<"ModerationItem", 'String'>
    readonly targetType: FieldRef<"ModerationItem", 'String'>
    readonly targetId: FieldRef<"ModerationItem", 'String'>
    readonly reason: FieldRef<"ModerationItem", 'String'>
    readonly status: FieldRef<"ModerationItem", 'String'>
    readonly resolvedBy: FieldRef<"ModerationItem", 'String'>
    readonly note: FieldRef<"ModerationItem", 'String'>
    readonly createdAt: FieldRef<"ModerationItem", 'DateTime'>
    readonly resolvedAt: FieldRef<"ModerationItem", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * ModerationItem findUnique
   */
  export type ModerationItemFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ModerationItem
     */
    select?: ModerationItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ModerationItem
     */
    omit?: ModerationItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ModerationItemInclude<ExtArgs> | null
    /**
     * Filter, which ModerationItem to fetch.
     */
    where: ModerationItemWhereUniqueInput
  }

  /**
   * ModerationItem findUniqueOrThrow
   */
  export type ModerationItemFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ModerationItem
     */
    select?: ModerationItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ModerationItem
     */
    omit?: ModerationItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ModerationItemInclude<ExtArgs> | null
    /**
     * Filter, which ModerationItem to fetch.
     */
    where: ModerationItemWhereUniqueInput
  }

  /**
   * ModerationItem findFirst
   */
  export type ModerationItemFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ModerationItem
     */
    select?: ModerationItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ModerationItem
     */
    omit?: ModerationItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ModerationItemInclude<ExtArgs> | null
    /**
     * Filter, which ModerationItem to fetch.
     */
    where?: ModerationItemWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ModerationItems to fetch.
     */
    orderBy?: ModerationItemOrderByWithRelationInput | ModerationItemOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ModerationItems.
     */
    cursor?: ModerationItemWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ModerationItems from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ModerationItems.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ModerationItems.
     */
    distinct?: ModerationItemScalarFieldEnum | ModerationItemScalarFieldEnum[]
  }

  /**
   * ModerationItem findFirstOrThrow
   */
  export type ModerationItemFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ModerationItem
     */
    select?: ModerationItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ModerationItem
     */
    omit?: ModerationItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ModerationItemInclude<ExtArgs> | null
    /**
     * Filter, which ModerationItem to fetch.
     */
    where?: ModerationItemWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ModerationItems to fetch.
     */
    orderBy?: ModerationItemOrderByWithRelationInput | ModerationItemOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for ModerationItems.
     */
    cursor?: ModerationItemWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ModerationItems from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ModerationItems.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of ModerationItems.
     */
    distinct?: ModerationItemScalarFieldEnum | ModerationItemScalarFieldEnum[]
  }

  /**
   * ModerationItem findMany
   */
  export type ModerationItemFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ModerationItem
     */
    select?: ModerationItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ModerationItem
     */
    omit?: ModerationItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ModerationItemInclude<ExtArgs> | null
    /**
     * Filter, which ModerationItems to fetch.
     */
    where?: ModerationItemWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of ModerationItems to fetch.
     */
    orderBy?: ModerationItemOrderByWithRelationInput | ModerationItemOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing ModerationItems.
     */
    cursor?: ModerationItemWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` ModerationItems from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` ModerationItems.
     */
    skip?: number
    distinct?: ModerationItemScalarFieldEnum | ModerationItemScalarFieldEnum[]
  }

  /**
   * ModerationItem create
   */
  export type ModerationItemCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ModerationItem
     */
    select?: ModerationItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ModerationItem
     */
    omit?: ModerationItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ModerationItemInclude<ExtArgs> | null
    /**
     * The data needed to create a ModerationItem.
     */
    data: XOR<ModerationItemCreateInput, ModerationItemUncheckedCreateInput>
  }

  /**
   * ModerationItem createMany
   */
  export type ModerationItemCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many ModerationItems.
     */
    data: ModerationItemCreateManyInput | ModerationItemCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * ModerationItem createManyAndReturn
   */
  export type ModerationItemCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ModerationItem
     */
    select?: ModerationItemSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ModerationItem
     */
    omit?: ModerationItemOmit<ExtArgs> | null
    /**
     * The data used to create many ModerationItems.
     */
    data: ModerationItemCreateManyInput | ModerationItemCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ModerationItemIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * ModerationItem update
   */
  export type ModerationItemUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ModerationItem
     */
    select?: ModerationItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ModerationItem
     */
    omit?: ModerationItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ModerationItemInclude<ExtArgs> | null
    /**
     * The data needed to update a ModerationItem.
     */
    data: XOR<ModerationItemUpdateInput, ModerationItemUncheckedUpdateInput>
    /**
     * Choose, which ModerationItem to update.
     */
    where: ModerationItemWhereUniqueInput
  }

  /**
   * ModerationItem updateMany
   */
  export type ModerationItemUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update ModerationItems.
     */
    data: XOR<ModerationItemUpdateManyMutationInput, ModerationItemUncheckedUpdateManyInput>
    /**
     * Filter which ModerationItems to update
     */
    where?: ModerationItemWhereInput
    /**
     * Limit how many ModerationItems to update.
     */
    limit?: number
  }

  /**
   * ModerationItem updateManyAndReturn
   */
  export type ModerationItemUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ModerationItem
     */
    select?: ModerationItemSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the ModerationItem
     */
    omit?: ModerationItemOmit<ExtArgs> | null
    /**
     * The data used to update ModerationItems.
     */
    data: XOR<ModerationItemUpdateManyMutationInput, ModerationItemUncheckedUpdateManyInput>
    /**
     * Filter which ModerationItems to update
     */
    where?: ModerationItemWhereInput
    /**
     * Limit how many ModerationItems to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ModerationItemIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * ModerationItem upsert
   */
  export type ModerationItemUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ModerationItem
     */
    select?: ModerationItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ModerationItem
     */
    omit?: ModerationItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ModerationItemInclude<ExtArgs> | null
    /**
     * The filter to search for the ModerationItem to update in case it exists.
     */
    where: ModerationItemWhereUniqueInput
    /**
     * In case the ModerationItem found by the `where` argument doesn't exist, create a new ModerationItem with this data.
     */
    create: XOR<ModerationItemCreateInput, ModerationItemUncheckedCreateInput>
    /**
     * In case the ModerationItem was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ModerationItemUpdateInput, ModerationItemUncheckedUpdateInput>
  }

  /**
   * ModerationItem delete
   */
  export type ModerationItemDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ModerationItem
     */
    select?: ModerationItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ModerationItem
     */
    omit?: ModerationItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ModerationItemInclude<ExtArgs> | null
    /**
     * Filter which ModerationItem to delete.
     */
    where: ModerationItemWhereUniqueInput
  }

  /**
   * ModerationItem deleteMany
   */
  export type ModerationItemDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which ModerationItems to delete
     */
    where?: ModerationItemWhereInput
    /**
     * Limit how many ModerationItems to delete.
     */
    limit?: number
  }

  /**
   * ModerationItem without action
   */
  export type ModerationItemDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ModerationItem
     */
    select?: ModerationItemSelect<ExtArgs> | null
    /**
     * Omit specific fields from the ModerationItem
     */
    omit?: ModerationItemOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: ModerationItemInclude<ExtArgs> | null
  }


  /**
   * Model CreatorPage
   */

  export type AggregateCreatorPage = {
    _count: CreatorPageCountAggregateOutputType | null
    _avg: CreatorPageAvgAggregateOutputType | null
    _sum: CreatorPageSumAggregateOutputType | null
    _min: CreatorPageMinAggregateOutputType | null
    _max: CreatorPageMaxAggregateOutputType | null
  }

  export type CreatorPageAvgAggregateOutputType = {
    viewsCount: number | null
    followsCount: number | null
    clicksCount: number | null
  }

  export type CreatorPageSumAggregateOutputType = {
    viewsCount: number | null
    followsCount: number | null
    clicksCount: number | null
  }

  export type CreatorPageMinAggregateOutputType = {
    id: string | null
    slug: string | null
    title: string | null
    category: string | null
    ownerId: string | null
    viewsCount: number | null
    followsCount: number | null
    clicksCount: number | null
    createdAt: Date | null
  }

  export type CreatorPageMaxAggregateOutputType = {
    id: string | null
    slug: string | null
    title: string | null
    category: string | null
    ownerId: string | null
    viewsCount: number | null
    followsCount: number | null
    clicksCount: number | null
    createdAt: Date | null
  }

  export type CreatorPageCountAggregateOutputType = {
    id: number
    slug: number
    title: number
    category: number
    ownerId: number
    viewsCount: number
    followsCount: number
    clicksCount: number
    createdAt: number
    _all: number
  }


  export type CreatorPageAvgAggregateInputType = {
    viewsCount?: true
    followsCount?: true
    clicksCount?: true
  }

  export type CreatorPageSumAggregateInputType = {
    viewsCount?: true
    followsCount?: true
    clicksCount?: true
  }

  export type CreatorPageMinAggregateInputType = {
    id?: true
    slug?: true
    title?: true
    category?: true
    ownerId?: true
    viewsCount?: true
    followsCount?: true
    clicksCount?: true
    createdAt?: true
  }

  export type CreatorPageMaxAggregateInputType = {
    id?: true
    slug?: true
    title?: true
    category?: true
    ownerId?: true
    viewsCount?: true
    followsCount?: true
    clicksCount?: true
    createdAt?: true
  }

  export type CreatorPageCountAggregateInputType = {
    id?: true
    slug?: true
    title?: true
    category?: true
    ownerId?: true
    viewsCount?: true
    followsCount?: true
    clicksCount?: true
    createdAt?: true
    _all?: true
  }

  export type CreatorPageAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CreatorPage to aggregate.
     */
    where?: CreatorPageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorPages to fetch.
     */
    orderBy?: CreatorPageOrderByWithRelationInput | CreatorPageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CreatorPageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorPages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorPages.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned CreatorPages
    **/
    _count?: true | CreatorPageCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: CreatorPageAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: CreatorPageSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CreatorPageMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CreatorPageMaxAggregateInputType
  }

  export type GetCreatorPageAggregateType<T extends CreatorPageAggregateArgs> = {
        [P in keyof T & keyof AggregateCreatorPage]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCreatorPage[P]>
      : GetScalarType<T[P], AggregateCreatorPage[P]>
  }




  export type CreatorPageGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CreatorPageWhereInput
    orderBy?: CreatorPageOrderByWithAggregationInput | CreatorPageOrderByWithAggregationInput[]
    by: CreatorPageScalarFieldEnum[] | CreatorPageScalarFieldEnum
    having?: CreatorPageScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CreatorPageCountAggregateInputType | true
    _avg?: CreatorPageAvgAggregateInputType
    _sum?: CreatorPageSumAggregateInputType
    _min?: CreatorPageMinAggregateInputType
    _max?: CreatorPageMaxAggregateInputType
  }

  export type CreatorPageGroupByOutputType = {
    id: string
    slug: string
    title: string
    category: string
    ownerId: string
    viewsCount: number
    followsCount: number
    clicksCount: number
    createdAt: Date
    _count: CreatorPageCountAggregateOutputType | null
    _avg: CreatorPageAvgAggregateOutputType | null
    _sum: CreatorPageSumAggregateOutputType | null
    _min: CreatorPageMinAggregateOutputType | null
    _max: CreatorPageMaxAggregateOutputType | null
  }

  type GetCreatorPageGroupByPayload<T extends CreatorPageGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CreatorPageGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CreatorPageGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CreatorPageGroupByOutputType[P]>
            : GetScalarType<T[P], CreatorPageGroupByOutputType[P]>
        }
      >
    >


  export type CreatorPageSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    slug?: boolean
    title?: boolean
    category?: boolean
    ownerId?: boolean
    viewsCount?: boolean
    followsCount?: boolean
    clicksCount?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["creatorPage"]>

  export type CreatorPageSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    slug?: boolean
    title?: boolean
    category?: boolean
    ownerId?: boolean
    viewsCount?: boolean
    followsCount?: boolean
    clicksCount?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["creatorPage"]>

  export type CreatorPageSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    slug?: boolean
    title?: boolean
    category?: boolean
    ownerId?: boolean
    viewsCount?: boolean
    followsCount?: boolean
    clicksCount?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["creatorPage"]>

  export type CreatorPageSelectScalar = {
    id?: boolean
    slug?: boolean
    title?: boolean
    category?: boolean
    ownerId?: boolean
    viewsCount?: boolean
    followsCount?: boolean
    clicksCount?: boolean
    createdAt?: boolean
  }

  export type CreatorPageOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "slug" | "title" | "category" | "ownerId" | "viewsCount" | "followsCount" | "clicksCount" | "createdAt", ExtArgs["result"]["creatorPage"]>

  export type $CreatorPagePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "CreatorPage"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      slug: string
      title: string
      category: string
      ownerId: string
      viewsCount: number
      followsCount: number
      clicksCount: number
      createdAt: Date
    }, ExtArgs["result"]["creatorPage"]>
    composites: {}
  }

  type CreatorPageGetPayload<S extends boolean | null | undefined | CreatorPageDefaultArgs> = $Result.GetResult<Prisma.$CreatorPagePayload, S>

  type CreatorPageCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CreatorPageFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CreatorPageCountAggregateInputType | true
    }

  export interface CreatorPageDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['CreatorPage'], meta: { name: 'CreatorPage' } }
    /**
     * Find zero or one CreatorPage that matches the filter.
     * @param {CreatorPageFindUniqueArgs} args - Arguments to find a CreatorPage
     * @example
     * // Get one CreatorPage
     * const creatorPage = await prisma.creatorPage.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CreatorPageFindUniqueArgs>(args: SelectSubset<T, CreatorPageFindUniqueArgs<ExtArgs>>): Prisma__CreatorPageClient<$Result.GetResult<Prisma.$CreatorPagePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one CreatorPage that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CreatorPageFindUniqueOrThrowArgs} args - Arguments to find a CreatorPage
     * @example
     * // Get one CreatorPage
     * const creatorPage = await prisma.creatorPage.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CreatorPageFindUniqueOrThrowArgs>(args: SelectSubset<T, CreatorPageFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CreatorPageClient<$Result.GetResult<Prisma.$CreatorPagePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CreatorPage that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorPageFindFirstArgs} args - Arguments to find a CreatorPage
     * @example
     * // Get one CreatorPage
     * const creatorPage = await prisma.creatorPage.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CreatorPageFindFirstArgs>(args?: SelectSubset<T, CreatorPageFindFirstArgs<ExtArgs>>): Prisma__CreatorPageClient<$Result.GetResult<Prisma.$CreatorPagePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CreatorPage that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorPageFindFirstOrThrowArgs} args - Arguments to find a CreatorPage
     * @example
     * // Get one CreatorPage
     * const creatorPage = await prisma.creatorPage.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CreatorPageFindFirstOrThrowArgs>(args?: SelectSubset<T, CreatorPageFindFirstOrThrowArgs<ExtArgs>>): Prisma__CreatorPageClient<$Result.GetResult<Prisma.$CreatorPagePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more CreatorPages that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorPageFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all CreatorPages
     * const creatorPages = await prisma.creatorPage.findMany()
     * 
     * // Get first 10 CreatorPages
     * const creatorPages = await prisma.creatorPage.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const creatorPageWithIdOnly = await prisma.creatorPage.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends CreatorPageFindManyArgs>(args?: SelectSubset<T, CreatorPageFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorPagePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a CreatorPage.
     * @param {CreatorPageCreateArgs} args - Arguments to create a CreatorPage.
     * @example
     * // Create one CreatorPage
     * const CreatorPage = await prisma.creatorPage.create({
     *   data: {
     *     // ... data to create a CreatorPage
     *   }
     * })
     * 
     */
    create<T extends CreatorPageCreateArgs>(args: SelectSubset<T, CreatorPageCreateArgs<ExtArgs>>): Prisma__CreatorPageClient<$Result.GetResult<Prisma.$CreatorPagePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many CreatorPages.
     * @param {CreatorPageCreateManyArgs} args - Arguments to create many CreatorPages.
     * @example
     * // Create many CreatorPages
     * const creatorPage = await prisma.creatorPage.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CreatorPageCreateManyArgs>(args?: SelectSubset<T, CreatorPageCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many CreatorPages and returns the data saved in the database.
     * @param {CreatorPageCreateManyAndReturnArgs} args - Arguments to create many CreatorPages.
     * @example
     * // Create many CreatorPages
     * const creatorPage = await prisma.creatorPage.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many CreatorPages and only return the `id`
     * const creatorPageWithIdOnly = await prisma.creatorPage.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends CreatorPageCreateManyAndReturnArgs>(args?: SelectSubset<T, CreatorPageCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorPagePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a CreatorPage.
     * @param {CreatorPageDeleteArgs} args - Arguments to delete one CreatorPage.
     * @example
     * // Delete one CreatorPage
     * const CreatorPage = await prisma.creatorPage.delete({
     *   where: {
     *     // ... filter to delete one CreatorPage
     *   }
     * })
     * 
     */
    delete<T extends CreatorPageDeleteArgs>(args: SelectSubset<T, CreatorPageDeleteArgs<ExtArgs>>): Prisma__CreatorPageClient<$Result.GetResult<Prisma.$CreatorPagePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one CreatorPage.
     * @param {CreatorPageUpdateArgs} args - Arguments to update one CreatorPage.
     * @example
     * // Update one CreatorPage
     * const creatorPage = await prisma.creatorPage.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CreatorPageUpdateArgs>(args: SelectSubset<T, CreatorPageUpdateArgs<ExtArgs>>): Prisma__CreatorPageClient<$Result.GetResult<Prisma.$CreatorPagePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more CreatorPages.
     * @param {CreatorPageDeleteManyArgs} args - Arguments to filter CreatorPages to delete.
     * @example
     * // Delete a few CreatorPages
     * const { count } = await prisma.creatorPage.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CreatorPageDeleteManyArgs>(args?: SelectSubset<T, CreatorPageDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CreatorPages.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorPageUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many CreatorPages
     * const creatorPage = await prisma.creatorPage.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CreatorPageUpdateManyArgs>(args: SelectSubset<T, CreatorPageUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CreatorPages and returns the data updated in the database.
     * @param {CreatorPageUpdateManyAndReturnArgs} args - Arguments to update many CreatorPages.
     * @example
     * // Update many CreatorPages
     * const creatorPage = await prisma.creatorPage.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more CreatorPages and only return the `id`
     * const creatorPageWithIdOnly = await prisma.creatorPage.updateManyAndReturn({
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
    updateManyAndReturn<T extends CreatorPageUpdateManyAndReturnArgs>(args: SelectSubset<T, CreatorPageUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CreatorPagePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one CreatorPage.
     * @param {CreatorPageUpsertArgs} args - Arguments to update or create a CreatorPage.
     * @example
     * // Update or create a CreatorPage
     * const creatorPage = await prisma.creatorPage.upsert({
     *   create: {
     *     // ... data to create a CreatorPage
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the CreatorPage we want to update
     *   }
     * })
     */
    upsert<T extends CreatorPageUpsertArgs>(args: SelectSubset<T, CreatorPageUpsertArgs<ExtArgs>>): Prisma__CreatorPageClient<$Result.GetResult<Prisma.$CreatorPagePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of CreatorPages.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorPageCountArgs} args - Arguments to filter CreatorPages to count.
     * @example
     * // Count the number of CreatorPages
     * const count = await prisma.creatorPage.count({
     *   where: {
     *     // ... the filter for the CreatorPages we want to count
     *   }
     * })
    **/
    count<T extends CreatorPageCountArgs>(
      args?: Subset<T, CreatorPageCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CreatorPageCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a CreatorPage.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorPageAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends CreatorPageAggregateArgs>(args: Subset<T, CreatorPageAggregateArgs>): Prisma.PrismaPromise<GetCreatorPageAggregateType<T>>

    /**
     * Group by CreatorPage.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CreatorPageGroupByArgs} args - Group by arguments.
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
      T extends CreatorPageGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CreatorPageGroupByArgs['orderBy'] }
        : { orderBy?: CreatorPageGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, CreatorPageGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCreatorPageGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the CreatorPage model
   */
  readonly fields: CreatorPageFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for CreatorPage.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CreatorPageClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the CreatorPage model
   */
  interface CreatorPageFieldRefs {
    readonly id: FieldRef<"CreatorPage", 'String'>
    readonly slug: FieldRef<"CreatorPage", 'String'>
    readonly title: FieldRef<"CreatorPage", 'String'>
    readonly category: FieldRef<"CreatorPage", 'String'>
    readonly ownerId: FieldRef<"CreatorPage", 'String'>
    readonly viewsCount: FieldRef<"CreatorPage", 'Int'>
    readonly followsCount: FieldRef<"CreatorPage", 'Int'>
    readonly clicksCount: FieldRef<"CreatorPage", 'Int'>
    readonly createdAt: FieldRef<"CreatorPage", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * CreatorPage findUnique
   */
  export type CreatorPageFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorPage
     */
    select?: CreatorPageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorPage
     */
    omit?: CreatorPageOmit<ExtArgs> | null
    /**
     * Filter, which CreatorPage to fetch.
     */
    where: CreatorPageWhereUniqueInput
  }

  /**
   * CreatorPage findUniqueOrThrow
   */
  export type CreatorPageFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorPage
     */
    select?: CreatorPageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorPage
     */
    omit?: CreatorPageOmit<ExtArgs> | null
    /**
     * Filter, which CreatorPage to fetch.
     */
    where: CreatorPageWhereUniqueInput
  }

  /**
   * CreatorPage findFirst
   */
  export type CreatorPageFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorPage
     */
    select?: CreatorPageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorPage
     */
    omit?: CreatorPageOmit<ExtArgs> | null
    /**
     * Filter, which CreatorPage to fetch.
     */
    where?: CreatorPageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorPages to fetch.
     */
    orderBy?: CreatorPageOrderByWithRelationInput | CreatorPageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CreatorPages.
     */
    cursor?: CreatorPageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorPages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorPages.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CreatorPages.
     */
    distinct?: CreatorPageScalarFieldEnum | CreatorPageScalarFieldEnum[]
  }

  /**
   * CreatorPage findFirstOrThrow
   */
  export type CreatorPageFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorPage
     */
    select?: CreatorPageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorPage
     */
    omit?: CreatorPageOmit<ExtArgs> | null
    /**
     * Filter, which CreatorPage to fetch.
     */
    where?: CreatorPageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorPages to fetch.
     */
    orderBy?: CreatorPageOrderByWithRelationInput | CreatorPageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CreatorPages.
     */
    cursor?: CreatorPageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorPages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorPages.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CreatorPages.
     */
    distinct?: CreatorPageScalarFieldEnum | CreatorPageScalarFieldEnum[]
  }

  /**
   * CreatorPage findMany
   */
  export type CreatorPageFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorPage
     */
    select?: CreatorPageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorPage
     */
    omit?: CreatorPageOmit<ExtArgs> | null
    /**
     * Filter, which CreatorPages to fetch.
     */
    where?: CreatorPageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CreatorPages to fetch.
     */
    orderBy?: CreatorPageOrderByWithRelationInput | CreatorPageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing CreatorPages.
     */
    cursor?: CreatorPageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CreatorPages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CreatorPages.
     */
    skip?: number
    distinct?: CreatorPageScalarFieldEnum | CreatorPageScalarFieldEnum[]
  }

  /**
   * CreatorPage create
   */
  export type CreatorPageCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorPage
     */
    select?: CreatorPageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorPage
     */
    omit?: CreatorPageOmit<ExtArgs> | null
    /**
     * The data needed to create a CreatorPage.
     */
    data: XOR<CreatorPageCreateInput, CreatorPageUncheckedCreateInput>
  }

  /**
   * CreatorPage createMany
   */
  export type CreatorPageCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many CreatorPages.
     */
    data: CreatorPageCreateManyInput | CreatorPageCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CreatorPage createManyAndReturn
   */
  export type CreatorPageCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorPage
     */
    select?: CreatorPageSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorPage
     */
    omit?: CreatorPageOmit<ExtArgs> | null
    /**
     * The data used to create many CreatorPages.
     */
    data: CreatorPageCreateManyInput | CreatorPageCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CreatorPage update
   */
  export type CreatorPageUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorPage
     */
    select?: CreatorPageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorPage
     */
    omit?: CreatorPageOmit<ExtArgs> | null
    /**
     * The data needed to update a CreatorPage.
     */
    data: XOR<CreatorPageUpdateInput, CreatorPageUncheckedUpdateInput>
    /**
     * Choose, which CreatorPage to update.
     */
    where: CreatorPageWhereUniqueInput
  }

  /**
   * CreatorPage updateMany
   */
  export type CreatorPageUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update CreatorPages.
     */
    data: XOR<CreatorPageUpdateManyMutationInput, CreatorPageUncheckedUpdateManyInput>
    /**
     * Filter which CreatorPages to update
     */
    where?: CreatorPageWhereInput
    /**
     * Limit how many CreatorPages to update.
     */
    limit?: number
  }

  /**
   * CreatorPage updateManyAndReturn
   */
  export type CreatorPageUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorPage
     */
    select?: CreatorPageSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorPage
     */
    omit?: CreatorPageOmit<ExtArgs> | null
    /**
     * The data used to update CreatorPages.
     */
    data: XOR<CreatorPageUpdateManyMutationInput, CreatorPageUncheckedUpdateManyInput>
    /**
     * Filter which CreatorPages to update
     */
    where?: CreatorPageWhereInput
    /**
     * Limit how many CreatorPages to update.
     */
    limit?: number
  }

  /**
   * CreatorPage upsert
   */
  export type CreatorPageUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorPage
     */
    select?: CreatorPageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorPage
     */
    omit?: CreatorPageOmit<ExtArgs> | null
    /**
     * The filter to search for the CreatorPage to update in case it exists.
     */
    where: CreatorPageWhereUniqueInput
    /**
     * In case the CreatorPage found by the `where` argument doesn't exist, create a new CreatorPage with this data.
     */
    create: XOR<CreatorPageCreateInput, CreatorPageUncheckedCreateInput>
    /**
     * In case the CreatorPage was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CreatorPageUpdateInput, CreatorPageUncheckedUpdateInput>
  }

  /**
   * CreatorPage delete
   */
  export type CreatorPageDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorPage
     */
    select?: CreatorPageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorPage
     */
    omit?: CreatorPageOmit<ExtArgs> | null
    /**
     * Filter which CreatorPage to delete.
     */
    where: CreatorPageWhereUniqueInput
  }

  /**
   * CreatorPage deleteMany
   */
  export type CreatorPageDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CreatorPages to delete
     */
    where?: CreatorPageWhereInput
    /**
     * Limit how many CreatorPages to delete.
     */
    limit?: number
  }

  /**
   * CreatorPage without action
   */
  export type CreatorPageDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CreatorPage
     */
    select?: CreatorPageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CreatorPage
     */
    omit?: CreatorPageOmit<ExtArgs> | null
  }


  /**
   * Model CommunityEvent
   */

  export type AggregateCommunityEvent = {
    _count: CommunityEventCountAggregateOutputType | null
    _min: CommunityEventMinAggregateOutputType | null
    _max: CommunityEventMaxAggregateOutputType | null
  }

  export type CommunityEventMinAggregateOutputType = {
    id: string | null
    communityId: string | null
    hostId: string | null
    title: string | null
    startsAt: Date | null
    timezone: string | null
    location: string | null
    createdAt: Date | null
  }

  export type CommunityEventMaxAggregateOutputType = {
    id: string | null
    communityId: string | null
    hostId: string | null
    title: string | null
    startsAt: Date | null
    timezone: string | null
    location: string | null
    createdAt: Date | null
  }

  export type CommunityEventCountAggregateOutputType = {
    id: number
    communityId: number
    hostId: number
    title: number
    startsAt: number
    timezone: number
    location: number
    createdAt: number
    _all: number
  }


  export type CommunityEventMinAggregateInputType = {
    id?: true
    communityId?: true
    hostId?: true
    title?: true
    startsAt?: true
    timezone?: true
    location?: true
    createdAt?: true
  }

  export type CommunityEventMaxAggregateInputType = {
    id?: true
    communityId?: true
    hostId?: true
    title?: true
    startsAt?: true
    timezone?: true
    location?: true
    createdAt?: true
  }

  export type CommunityEventCountAggregateInputType = {
    id?: true
    communityId?: true
    hostId?: true
    title?: true
    startsAt?: true
    timezone?: true
    location?: true
    createdAt?: true
    _all?: true
  }

  export type CommunityEventAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CommunityEvent to aggregate.
     */
    where?: CommunityEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CommunityEvents to fetch.
     */
    orderBy?: CommunityEventOrderByWithRelationInput | CommunityEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CommunityEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CommunityEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CommunityEvents.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned CommunityEvents
    **/
    _count?: true | CommunityEventCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CommunityEventMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CommunityEventMaxAggregateInputType
  }

  export type GetCommunityEventAggregateType<T extends CommunityEventAggregateArgs> = {
        [P in keyof T & keyof AggregateCommunityEvent]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCommunityEvent[P]>
      : GetScalarType<T[P], AggregateCommunityEvent[P]>
  }




  export type CommunityEventGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CommunityEventWhereInput
    orderBy?: CommunityEventOrderByWithAggregationInput | CommunityEventOrderByWithAggregationInput[]
    by: CommunityEventScalarFieldEnum[] | CommunityEventScalarFieldEnum
    having?: CommunityEventScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CommunityEventCountAggregateInputType | true
    _min?: CommunityEventMinAggregateInputType
    _max?: CommunityEventMaxAggregateInputType
  }

  export type CommunityEventGroupByOutputType = {
    id: string
    communityId: string | null
    hostId: string
    title: string
    startsAt: Date
    timezone: string
    location: string
    createdAt: Date
    _count: CommunityEventCountAggregateOutputType | null
    _min: CommunityEventMinAggregateOutputType | null
    _max: CommunityEventMaxAggregateOutputType | null
  }

  type GetCommunityEventGroupByPayload<T extends CommunityEventGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CommunityEventGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CommunityEventGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CommunityEventGroupByOutputType[P]>
            : GetScalarType<T[P], CommunityEventGroupByOutputType[P]>
        }
      >
    >


  export type CommunityEventSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    communityId?: boolean
    hostId?: boolean
    title?: boolean
    startsAt?: boolean
    timezone?: boolean
    location?: boolean
    createdAt?: boolean
    rsvps?: boolean | CommunityEvent$rsvpsArgs<ExtArgs>
    _count?: boolean | CommunityEventCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["communityEvent"]>

  export type CommunityEventSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    communityId?: boolean
    hostId?: boolean
    title?: boolean
    startsAt?: boolean
    timezone?: boolean
    location?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["communityEvent"]>

  export type CommunityEventSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    communityId?: boolean
    hostId?: boolean
    title?: boolean
    startsAt?: boolean
    timezone?: boolean
    location?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["communityEvent"]>

  export type CommunityEventSelectScalar = {
    id?: boolean
    communityId?: boolean
    hostId?: boolean
    title?: boolean
    startsAt?: boolean
    timezone?: boolean
    location?: boolean
    createdAt?: boolean
  }

  export type CommunityEventOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "communityId" | "hostId" | "title" | "startsAt" | "timezone" | "location" | "createdAt", ExtArgs["result"]["communityEvent"]>
  export type CommunityEventInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    rsvps?: boolean | CommunityEvent$rsvpsArgs<ExtArgs>
    _count?: boolean | CommunityEventCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type CommunityEventIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type CommunityEventIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $CommunityEventPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "CommunityEvent"
    objects: {
      rsvps: Prisma.$EventRsvpPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      communityId: string | null
      hostId: string
      title: string
      startsAt: Date
      timezone: string
      location: string
      createdAt: Date
    }, ExtArgs["result"]["communityEvent"]>
    composites: {}
  }

  type CommunityEventGetPayload<S extends boolean | null | undefined | CommunityEventDefaultArgs> = $Result.GetResult<Prisma.$CommunityEventPayload, S>

  type CommunityEventCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CommunityEventFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CommunityEventCountAggregateInputType | true
    }

  export interface CommunityEventDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['CommunityEvent'], meta: { name: 'CommunityEvent' } }
    /**
     * Find zero or one CommunityEvent that matches the filter.
     * @param {CommunityEventFindUniqueArgs} args - Arguments to find a CommunityEvent
     * @example
     * // Get one CommunityEvent
     * const communityEvent = await prisma.communityEvent.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CommunityEventFindUniqueArgs>(args: SelectSubset<T, CommunityEventFindUniqueArgs<ExtArgs>>): Prisma__CommunityEventClient<$Result.GetResult<Prisma.$CommunityEventPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one CommunityEvent that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CommunityEventFindUniqueOrThrowArgs} args - Arguments to find a CommunityEvent
     * @example
     * // Get one CommunityEvent
     * const communityEvent = await prisma.communityEvent.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CommunityEventFindUniqueOrThrowArgs>(args: SelectSubset<T, CommunityEventFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CommunityEventClient<$Result.GetResult<Prisma.$CommunityEventPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CommunityEvent that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityEventFindFirstArgs} args - Arguments to find a CommunityEvent
     * @example
     * // Get one CommunityEvent
     * const communityEvent = await prisma.communityEvent.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CommunityEventFindFirstArgs>(args?: SelectSubset<T, CommunityEventFindFirstArgs<ExtArgs>>): Prisma__CommunityEventClient<$Result.GetResult<Prisma.$CommunityEventPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CommunityEvent that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityEventFindFirstOrThrowArgs} args - Arguments to find a CommunityEvent
     * @example
     * // Get one CommunityEvent
     * const communityEvent = await prisma.communityEvent.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CommunityEventFindFirstOrThrowArgs>(args?: SelectSubset<T, CommunityEventFindFirstOrThrowArgs<ExtArgs>>): Prisma__CommunityEventClient<$Result.GetResult<Prisma.$CommunityEventPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more CommunityEvents that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityEventFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all CommunityEvents
     * const communityEvents = await prisma.communityEvent.findMany()
     * 
     * // Get first 10 CommunityEvents
     * const communityEvents = await prisma.communityEvent.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const communityEventWithIdOnly = await prisma.communityEvent.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends CommunityEventFindManyArgs>(args?: SelectSubset<T, CommunityEventFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CommunityEventPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a CommunityEvent.
     * @param {CommunityEventCreateArgs} args - Arguments to create a CommunityEvent.
     * @example
     * // Create one CommunityEvent
     * const CommunityEvent = await prisma.communityEvent.create({
     *   data: {
     *     // ... data to create a CommunityEvent
     *   }
     * })
     * 
     */
    create<T extends CommunityEventCreateArgs>(args: SelectSubset<T, CommunityEventCreateArgs<ExtArgs>>): Prisma__CommunityEventClient<$Result.GetResult<Prisma.$CommunityEventPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many CommunityEvents.
     * @param {CommunityEventCreateManyArgs} args - Arguments to create many CommunityEvents.
     * @example
     * // Create many CommunityEvents
     * const communityEvent = await prisma.communityEvent.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CommunityEventCreateManyArgs>(args?: SelectSubset<T, CommunityEventCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many CommunityEvents and returns the data saved in the database.
     * @param {CommunityEventCreateManyAndReturnArgs} args - Arguments to create many CommunityEvents.
     * @example
     * // Create many CommunityEvents
     * const communityEvent = await prisma.communityEvent.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many CommunityEvents and only return the `id`
     * const communityEventWithIdOnly = await prisma.communityEvent.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends CommunityEventCreateManyAndReturnArgs>(args?: SelectSubset<T, CommunityEventCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CommunityEventPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a CommunityEvent.
     * @param {CommunityEventDeleteArgs} args - Arguments to delete one CommunityEvent.
     * @example
     * // Delete one CommunityEvent
     * const CommunityEvent = await prisma.communityEvent.delete({
     *   where: {
     *     // ... filter to delete one CommunityEvent
     *   }
     * })
     * 
     */
    delete<T extends CommunityEventDeleteArgs>(args: SelectSubset<T, CommunityEventDeleteArgs<ExtArgs>>): Prisma__CommunityEventClient<$Result.GetResult<Prisma.$CommunityEventPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one CommunityEvent.
     * @param {CommunityEventUpdateArgs} args - Arguments to update one CommunityEvent.
     * @example
     * // Update one CommunityEvent
     * const communityEvent = await prisma.communityEvent.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CommunityEventUpdateArgs>(args: SelectSubset<T, CommunityEventUpdateArgs<ExtArgs>>): Prisma__CommunityEventClient<$Result.GetResult<Prisma.$CommunityEventPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more CommunityEvents.
     * @param {CommunityEventDeleteManyArgs} args - Arguments to filter CommunityEvents to delete.
     * @example
     * // Delete a few CommunityEvents
     * const { count } = await prisma.communityEvent.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CommunityEventDeleteManyArgs>(args?: SelectSubset<T, CommunityEventDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CommunityEvents.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityEventUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many CommunityEvents
     * const communityEvent = await prisma.communityEvent.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CommunityEventUpdateManyArgs>(args: SelectSubset<T, CommunityEventUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CommunityEvents and returns the data updated in the database.
     * @param {CommunityEventUpdateManyAndReturnArgs} args - Arguments to update many CommunityEvents.
     * @example
     * // Update many CommunityEvents
     * const communityEvent = await prisma.communityEvent.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more CommunityEvents and only return the `id`
     * const communityEventWithIdOnly = await prisma.communityEvent.updateManyAndReturn({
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
    updateManyAndReturn<T extends CommunityEventUpdateManyAndReturnArgs>(args: SelectSubset<T, CommunityEventUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CommunityEventPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one CommunityEvent.
     * @param {CommunityEventUpsertArgs} args - Arguments to update or create a CommunityEvent.
     * @example
     * // Update or create a CommunityEvent
     * const communityEvent = await prisma.communityEvent.upsert({
     *   create: {
     *     // ... data to create a CommunityEvent
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the CommunityEvent we want to update
     *   }
     * })
     */
    upsert<T extends CommunityEventUpsertArgs>(args: SelectSubset<T, CommunityEventUpsertArgs<ExtArgs>>): Prisma__CommunityEventClient<$Result.GetResult<Prisma.$CommunityEventPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of CommunityEvents.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityEventCountArgs} args - Arguments to filter CommunityEvents to count.
     * @example
     * // Count the number of CommunityEvents
     * const count = await prisma.communityEvent.count({
     *   where: {
     *     // ... the filter for the CommunityEvents we want to count
     *   }
     * })
    **/
    count<T extends CommunityEventCountArgs>(
      args?: Subset<T, CommunityEventCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CommunityEventCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a CommunityEvent.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityEventAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends CommunityEventAggregateArgs>(args: Subset<T, CommunityEventAggregateArgs>): Prisma.PrismaPromise<GetCommunityEventAggregateType<T>>

    /**
     * Group by CommunityEvent.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityEventGroupByArgs} args - Group by arguments.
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
      T extends CommunityEventGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CommunityEventGroupByArgs['orderBy'] }
        : { orderBy?: CommunityEventGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, CommunityEventGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCommunityEventGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the CommunityEvent model
   */
  readonly fields: CommunityEventFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for CommunityEvent.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CommunityEventClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    rsvps<T extends CommunityEvent$rsvpsArgs<ExtArgs> = {}>(args?: Subset<T, CommunityEvent$rsvpsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EventRsvpPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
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
   * Fields of the CommunityEvent model
   */
  interface CommunityEventFieldRefs {
    readonly id: FieldRef<"CommunityEvent", 'String'>
    readonly communityId: FieldRef<"CommunityEvent", 'String'>
    readonly hostId: FieldRef<"CommunityEvent", 'String'>
    readonly title: FieldRef<"CommunityEvent", 'String'>
    readonly startsAt: FieldRef<"CommunityEvent", 'DateTime'>
    readonly timezone: FieldRef<"CommunityEvent", 'String'>
    readonly location: FieldRef<"CommunityEvent", 'String'>
    readonly createdAt: FieldRef<"CommunityEvent", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * CommunityEvent findUnique
   */
  export type CommunityEventFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityEvent
     */
    select?: CommunityEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityEvent
     */
    omit?: CommunityEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityEventInclude<ExtArgs> | null
    /**
     * Filter, which CommunityEvent to fetch.
     */
    where: CommunityEventWhereUniqueInput
  }

  /**
   * CommunityEvent findUniqueOrThrow
   */
  export type CommunityEventFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityEvent
     */
    select?: CommunityEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityEvent
     */
    omit?: CommunityEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityEventInclude<ExtArgs> | null
    /**
     * Filter, which CommunityEvent to fetch.
     */
    where: CommunityEventWhereUniqueInput
  }

  /**
   * CommunityEvent findFirst
   */
  export type CommunityEventFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityEvent
     */
    select?: CommunityEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityEvent
     */
    omit?: CommunityEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityEventInclude<ExtArgs> | null
    /**
     * Filter, which CommunityEvent to fetch.
     */
    where?: CommunityEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CommunityEvents to fetch.
     */
    orderBy?: CommunityEventOrderByWithRelationInput | CommunityEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CommunityEvents.
     */
    cursor?: CommunityEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CommunityEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CommunityEvents.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CommunityEvents.
     */
    distinct?: CommunityEventScalarFieldEnum | CommunityEventScalarFieldEnum[]
  }

  /**
   * CommunityEvent findFirstOrThrow
   */
  export type CommunityEventFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityEvent
     */
    select?: CommunityEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityEvent
     */
    omit?: CommunityEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityEventInclude<ExtArgs> | null
    /**
     * Filter, which CommunityEvent to fetch.
     */
    where?: CommunityEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CommunityEvents to fetch.
     */
    orderBy?: CommunityEventOrderByWithRelationInput | CommunityEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CommunityEvents.
     */
    cursor?: CommunityEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CommunityEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CommunityEvents.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CommunityEvents.
     */
    distinct?: CommunityEventScalarFieldEnum | CommunityEventScalarFieldEnum[]
  }

  /**
   * CommunityEvent findMany
   */
  export type CommunityEventFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityEvent
     */
    select?: CommunityEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityEvent
     */
    omit?: CommunityEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityEventInclude<ExtArgs> | null
    /**
     * Filter, which CommunityEvents to fetch.
     */
    where?: CommunityEventWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CommunityEvents to fetch.
     */
    orderBy?: CommunityEventOrderByWithRelationInput | CommunityEventOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing CommunityEvents.
     */
    cursor?: CommunityEventWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CommunityEvents from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CommunityEvents.
     */
    skip?: number
    distinct?: CommunityEventScalarFieldEnum | CommunityEventScalarFieldEnum[]
  }

  /**
   * CommunityEvent create
   */
  export type CommunityEventCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityEvent
     */
    select?: CommunityEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityEvent
     */
    omit?: CommunityEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityEventInclude<ExtArgs> | null
    /**
     * The data needed to create a CommunityEvent.
     */
    data: XOR<CommunityEventCreateInput, CommunityEventUncheckedCreateInput>
  }

  /**
   * CommunityEvent createMany
   */
  export type CommunityEventCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many CommunityEvents.
     */
    data: CommunityEventCreateManyInput | CommunityEventCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CommunityEvent createManyAndReturn
   */
  export type CommunityEventCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityEvent
     */
    select?: CommunityEventSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityEvent
     */
    omit?: CommunityEventOmit<ExtArgs> | null
    /**
     * The data used to create many CommunityEvents.
     */
    data: CommunityEventCreateManyInput | CommunityEventCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CommunityEvent update
   */
  export type CommunityEventUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityEvent
     */
    select?: CommunityEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityEvent
     */
    omit?: CommunityEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityEventInclude<ExtArgs> | null
    /**
     * The data needed to update a CommunityEvent.
     */
    data: XOR<CommunityEventUpdateInput, CommunityEventUncheckedUpdateInput>
    /**
     * Choose, which CommunityEvent to update.
     */
    where: CommunityEventWhereUniqueInput
  }

  /**
   * CommunityEvent updateMany
   */
  export type CommunityEventUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update CommunityEvents.
     */
    data: XOR<CommunityEventUpdateManyMutationInput, CommunityEventUncheckedUpdateManyInput>
    /**
     * Filter which CommunityEvents to update
     */
    where?: CommunityEventWhereInput
    /**
     * Limit how many CommunityEvents to update.
     */
    limit?: number
  }

  /**
   * CommunityEvent updateManyAndReturn
   */
  export type CommunityEventUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityEvent
     */
    select?: CommunityEventSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityEvent
     */
    omit?: CommunityEventOmit<ExtArgs> | null
    /**
     * The data used to update CommunityEvents.
     */
    data: XOR<CommunityEventUpdateManyMutationInput, CommunityEventUncheckedUpdateManyInput>
    /**
     * Filter which CommunityEvents to update
     */
    where?: CommunityEventWhereInput
    /**
     * Limit how many CommunityEvents to update.
     */
    limit?: number
  }

  /**
   * CommunityEvent upsert
   */
  export type CommunityEventUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityEvent
     */
    select?: CommunityEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityEvent
     */
    omit?: CommunityEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityEventInclude<ExtArgs> | null
    /**
     * The filter to search for the CommunityEvent to update in case it exists.
     */
    where: CommunityEventWhereUniqueInput
    /**
     * In case the CommunityEvent found by the `where` argument doesn't exist, create a new CommunityEvent with this data.
     */
    create: XOR<CommunityEventCreateInput, CommunityEventUncheckedCreateInput>
    /**
     * In case the CommunityEvent was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CommunityEventUpdateInput, CommunityEventUncheckedUpdateInput>
  }

  /**
   * CommunityEvent delete
   */
  export type CommunityEventDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityEvent
     */
    select?: CommunityEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityEvent
     */
    omit?: CommunityEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityEventInclude<ExtArgs> | null
    /**
     * Filter which CommunityEvent to delete.
     */
    where: CommunityEventWhereUniqueInput
  }

  /**
   * CommunityEvent deleteMany
   */
  export type CommunityEventDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CommunityEvents to delete
     */
    where?: CommunityEventWhereInput
    /**
     * Limit how many CommunityEvents to delete.
     */
    limit?: number
  }

  /**
   * CommunityEvent.rsvps
   */
  export type CommunityEvent$rsvpsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventRsvp
     */
    select?: EventRsvpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventRsvp
     */
    omit?: EventRsvpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventRsvpInclude<ExtArgs> | null
    where?: EventRsvpWhereInput
    orderBy?: EventRsvpOrderByWithRelationInput | EventRsvpOrderByWithRelationInput[]
    cursor?: EventRsvpWhereUniqueInput
    take?: number
    skip?: number
    distinct?: EventRsvpScalarFieldEnum | EventRsvpScalarFieldEnum[]
  }

  /**
   * CommunityEvent without action
   */
  export type CommunityEventDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityEvent
     */
    select?: CommunityEventSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityEvent
     */
    omit?: CommunityEventOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: CommunityEventInclude<ExtArgs> | null
  }


  /**
   * Model EventRsvp
   */

  export type AggregateEventRsvp = {
    _count: EventRsvpCountAggregateOutputType | null
    _min: EventRsvpMinAggregateOutputType | null
    _max: EventRsvpMaxAggregateOutputType | null
  }

  export type EventRsvpMinAggregateOutputType = {
    eventId: string | null
    userId: string | null
    status: string | null
    updatedAt: Date | null
  }

  export type EventRsvpMaxAggregateOutputType = {
    eventId: string | null
    userId: string | null
    status: string | null
    updatedAt: Date | null
  }

  export type EventRsvpCountAggregateOutputType = {
    eventId: number
    userId: number
    status: number
    updatedAt: number
    _all: number
  }


  export type EventRsvpMinAggregateInputType = {
    eventId?: true
    userId?: true
    status?: true
    updatedAt?: true
  }

  export type EventRsvpMaxAggregateInputType = {
    eventId?: true
    userId?: true
    status?: true
    updatedAt?: true
  }

  export type EventRsvpCountAggregateInputType = {
    eventId?: true
    userId?: true
    status?: true
    updatedAt?: true
    _all?: true
  }

  export type EventRsvpAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which EventRsvp to aggregate.
     */
    where?: EventRsvpWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EventRsvps to fetch.
     */
    orderBy?: EventRsvpOrderByWithRelationInput | EventRsvpOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: EventRsvpWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EventRsvps from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EventRsvps.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned EventRsvps
    **/
    _count?: true | EventRsvpCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: EventRsvpMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: EventRsvpMaxAggregateInputType
  }

  export type GetEventRsvpAggregateType<T extends EventRsvpAggregateArgs> = {
        [P in keyof T & keyof AggregateEventRsvp]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateEventRsvp[P]>
      : GetScalarType<T[P], AggregateEventRsvp[P]>
  }




  export type EventRsvpGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: EventRsvpWhereInput
    orderBy?: EventRsvpOrderByWithAggregationInput | EventRsvpOrderByWithAggregationInput[]
    by: EventRsvpScalarFieldEnum[] | EventRsvpScalarFieldEnum
    having?: EventRsvpScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: EventRsvpCountAggregateInputType | true
    _min?: EventRsvpMinAggregateInputType
    _max?: EventRsvpMaxAggregateInputType
  }

  export type EventRsvpGroupByOutputType = {
    eventId: string
    userId: string
    status: string
    updatedAt: Date
    _count: EventRsvpCountAggregateOutputType | null
    _min: EventRsvpMinAggregateOutputType | null
    _max: EventRsvpMaxAggregateOutputType | null
  }

  type GetEventRsvpGroupByPayload<T extends EventRsvpGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<EventRsvpGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof EventRsvpGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], EventRsvpGroupByOutputType[P]>
            : GetScalarType<T[P], EventRsvpGroupByOutputType[P]>
        }
      >
    >


  export type EventRsvpSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    eventId?: boolean
    userId?: boolean
    status?: boolean
    updatedAt?: boolean
    event?: boolean | CommunityEventDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["eventRsvp"]>

  export type EventRsvpSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    eventId?: boolean
    userId?: boolean
    status?: boolean
    updatedAt?: boolean
    event?: boolean | CommunityEventDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["eventRsvp"]>

  export type EventRsvpSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    eventId?: boolean
    userId?: boolean
    status?: boolean
    updatedAt?: boolean
    event?: boolean | CommunityEventDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["eventRsvp"]>

  export type EventRsvpSelectScalar = {
    eventId?: boolean
    userId?: boolean
    status?: boolean
    updatedAt?: boolean
  }

  export type EventRsvpOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"eventId" | "userId" | "status" | "updatedAt", ExtArgs["result"]["eventRsvp"]>
  export type EventRsvpInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    event?: boolean | CommunityEventDefaultArgs<ExtArgs>
  }
  export type EventRsvpIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    event?: boolean | CommunityEventDefaultArgs<ExtArgs>
  }
  export type EventRsvpIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    event?: boolean | CommunityEventDefaultArgs<ExtArgs>
  }

  export type $EventRsvpPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "EventRsvp"
    objects: {
      event: Prisma.$CommunityEventPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      eventId: string
      userId: string
      status: string
      updatedAt: Date
    }, ExtArgs["result"]["eventRsvp"]>
    composites: {}
  }

  type EventRsvpGetPayload<S extends boolean | null | undefined | EventRsvpDefaultArgs> = $Result.GetResult<Prisma.$EventRsvpPayload, S>

  type EventRsvpCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<EventRsvpFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: EventRsvpCountAggregateInputType | true
    }

  export interface EventRsvpDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['EventRsvp'], meta: { name: 'EventRsvp' } }
    /**
     * Find zero or one EventRsvp that matches the filter.
     * @param {EventRsvpFindUniqueArgs} args - Arguments to find a EventRsvp
     * @example
     * // Get one EventRsvp
     * const eventRsvp = await prisma.eventRsvp.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends EventRsvpFindUniqueArgs>(args: SelectSubset<T, EventRsvpFindUniqueArgs<ExtArgs>>): Prisma__EventRsvpClient<$Result.GetResult<Prisma.$EventRsvpPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one EventRsvp that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {EventRsvpFindUniqueOrThrowArgs} args - Arguments to find a EventRsvp
     * @example
     * // Get one EventRsvp
     * const eventRsvp = await prisma.eventRsvp.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends EventRsvpFindUniqueOrThrowArgs>(args: SelectSubset<T, EventRsvpFindUniqueOrThrowArgs<ExtArgs>>): Prisma__EventRsvpClient<$Result.GetResult<Prisma.$EventRsvpPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first EventRsvp that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventRsvpFindFirstArgs} args - Arguments to find a EventRsvp
     * @example
     * // Get one EventRsvp
     * const eventRsvp = await prisma.eventRsvp.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends EventRsvpFindFirstArgs>(args?: SelectSubset<T, EventRsvpFindFirstArgs<ExtArgs>>): Prisma__EventRsvpClient<$Result.GetResult<Prisma.$EventRsvpPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first EventRsvp that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventRsvpFindFirstOrThrowArgs} args - Arguments to find a EventRsvp
     * @example
     * // Get one EventRsvp
     * const eventRsvp = await prisma.eventRsvp.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends EventRsvpFindFirstOrThrowArgs>(args?: SelectSubset<T, EventRsvpFindFirstOrThrowArgs<ExtArgs>>): Prisma__EventRsvpClient<$Result.GetResult<Prisma.$EventRsvpPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more EventRsvps that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventRsvpFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all EventRsvps
     * const eventRsvps = await prisma.eventRsvp.findMany()
     * 
     * // Get first 10 EventRsvps
     * const eventRsvps = await prisma.eventRsvp.findMany({ take: 10 })
     * 
     * // Only select the `eventId`
     * const eventRsvpWithEventIdOnly = await prisma.eventRsvp.findMany({ select: { eventId: true } })
     * 
     */
    findMany<T extends EventRsvpFindManyArgs>(args?: SelectSubset<T, EventRsvpFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EventRsvpPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a EventRsvp.
     * @param {EventRsvpCreateArgs} args - Arguments to create a EventRsvp.
     * @example
     * // Create one EventRsvp
     * const EventRsvp = await prisma.eventRsvp.create({
     *   data: {
     *     // ... data to create a EventRsvp
     *   }
     * })
     * 
     */
    create<T extends EventRsvpCreateArgs>(args: SelectSubset<T, EventRsvpCreateArgs<ExtArgs>>): Prisma__EventRsvpClient<$Result.GetResult<Prisma.$EventRsvpPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many EventRsvps.
     * @param {EventRsvpCreateManyArgs} args - Arguments to create many EventRsvps.
     * @example
     * // Create many EventRsvps
     * const eventRsvp = await prisma.eventRsvp.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends EventRsvpCreateManyArgs>(args?: SelectSubset<T, EventRsvpCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many EventRsvps and returns the data saved in the database.
     * @param {EventRsvpCreateManyAndReturnArgs} args - Arguments to create many EventRsvps.
     * @example
     * // Create many EventRsvps
     * const eventRsvp = await prisma.eventRsvp.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many EventRsvps and only return the `eventId`
     * const eventRsvpWithEventIdOnly = await prisma.eventRsvp.createManyAndReturn({
     *   select: { eventId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends EventRsvpCreateManyAndReturnArgs>(args?: SelectSubset<T, EventRsvpCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EventRsvpPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a EventRsvp.
     * @param {EventRsvpDeleteArgs} args - Arguments to delete one EventRsvp.
     * @example
     * // Delete one EventRsvp
     * const EventRsvp = await prisma.eventRsvp.delete({
     *   where: {
     *     // ... filter to delete one EventRsvp
     *   }
     * })
     * 
     */
    delete<T extends EventRsvpDeleteArgs>(args: SelectSubset<T, EventRsvpDeleteArgs<ExtArgs>>): Prisma__EventRsvpClient<$Result.GetResult<Prisma.$EventRsvpPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one EventRsvp.
     * @param {EventRsvpUpdateArgs} args - Arguments to update one EventRsvp.
     * @example
     * // Update one EventRsvp
     * const eventRsvp = await prisma.eventRsvp.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends EventRsvpUpdateArgs>(args: SelectSubset<T, EventRsvpUpdateArgs<ExtArgs>>): Prisma__EventRsvpClient<$Result.GetResult<Prisma.$EventRsvpPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more EventRsvps.
     * @param {EventRsvpDeleteManyArgs} args - Arguments to filter EventRsvps to delete.
     * @example
     * // Delete a few EventRsvps
     * const { count } = await prisma.eventRsvp.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends EventRsvpDeleteManyArgs>(args?: SelectSubset<T, EventRsvpDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more EventRsvps.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventRsvpUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many EventRsvps
     * const eventRsvp = await prisma.eventRsvp.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends EventRsvpUpdateManyArgs>(args: SelectSubset<T, EventRsvpUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more EventRsvps and returns the data updated in the database.
     * @param {EventRsvpUpdateManyAndReturnArgs} args - Arguments to update many EventRsvps.
     * @example
     * // Update many EventRsvps
     * const eventRsvp = await prisma.eventRsvp.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more EventRsvps and only return the `eventId`
     * const eventRsvpWithEventIdOnly = await prisma.eventRsvp.updateManyAndReturn({
     *   select: { eventId: true },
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
    updateManyAndReturn<T extends EventRsvpUpdateManyAndReturnArgs>(args: SelectSubset<T, EventRsvpUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EventRsvpPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one EventRsvp.
     * @param {EventRsvpUpsertArgs} args - Arguments to update or create a EventRsvp.
     * @example
     * // Update or create a EventRsvp
     * const eventRsvp = await prisma.eventRsvp.upsert({
     *   create: {
     *     // ... data to create a EventRsvp
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the EventRsvp we want to update
     *   }
     * })
     */
    upsert<T extends EventRsvpUpsertArgs>(args: SelectSubset<T, EventRsvpUpsertArgs<ExtArgs>>): Prisma__EventRsvpClient<$Result.GetResult<Prisma.$EventRsvpPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of EventRsvps.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventRsvpCountArgs} args - Arguments to filter EventRsvps to count.
     * @example
     * // Count the number of EventRsvps
     * const count = await prisma.eventRsvp.count({
     *   where: {
     *     // ... the filter for the EventRsvps we want to count
     *   }
     * })
    **/
    count<T extends EventRsvpCountArgs>(
      args?: Subset<T, EventRsvpCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], EventRsvpCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a EventRsvp.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventRsvpAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends EventRsvpAggregateArgs>(args: Subset<T, EventRsvpAggregateArgs>): Prisma.PrismaPromise<GetEventRsvpAggregateType<T>>

    /**
     * Group by EventRsvp.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EventRsvpGroupByArgs} args - Group by arguments.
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
      T extends EventRsvpGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: EventRsvpGroupByArgs['orderBy'] }
        : { orderBy?: EventRsvpGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, EventRsvpGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetEventRsvpGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the EventRsvp model
   */
  readonly fields: EventRsvpFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for EventRsvp.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__EventRsvpClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    event<T extends CommunityEventDefaultArgs<ExtArgs> = {}>(args?: Subset<T, CommunityEventDefaultArgs<ExtArgs>>): Prisma__CommunityEventClient<$Result.GetResult<Prisma.$CommunityEventPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the EventRsvp model
   */
  interface EventRsvpFieldRefs {
    readonly eventId: FieldRef<"EventRsvp", 'String'>
    readonly userId: FieldRef<"EventRsvp", 'String'>
    readonly status: FieldRef<"EventRsvp", 'String'>
    readonly updatedAt: FieldRef<"EventRsvp", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * EventRsvp findUnique
   */
  export type EventRsvpFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventRsvp
     */
    select?: EventRsvpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventRsvp
     */
    omit?: EventRsvpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventRsvpInclude<ExtArgs> | null
    /**
     * Filter, which EventRsvp to fetch.
     */
    where: EventRsvpWhereUniqueInput
  }

  /**
   * EventRsvp findUniqueOrThrow
   */
  export type EventRsvpFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventRsvp
     */
    select?: EventRsvpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventRsvp
     */
    omit?: EventRsvpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventRsvpInclude<ExtArgs> | null
    /**
     * Filter, which EventRsvp to fetch.
     */
    where: EventRsvpWhereUniqueInput
  }

  /**
   * EventRsvp findFirst
   */
  export type EventRsvpFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventRsvp
     */
    select?: EventRsvpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventRsvp
     */
    omit?: EventRsvpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventRsvpInclude<ExtArgs> | null
    /**
     * Filter, which EventRsvp to fetch.
     */
    where?: EventRsvpWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EventRsvps to fetch.
     */
    orderBy?: EventRsvpOrderByWithRelationInput | EventRsvpOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for EventRsvps.
     */
    cursor?: EventRsvpWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EventRsvps from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EventRsvps.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EventRsvps.
     */
    distinct?: EventRsvpScalarFieldEnum | EventRsvpScalarFieldEnum[]
  }

  /**
   * EventRsvp findFirstOrThrow
   */
  export type EventRsvpFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventRsvp
     */
    select?: EventRsvpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventRsvp
     */
    omit?: EventRsvpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventRsvpInclude<ExtArgs> | null
    /**
     * Filter, which EventRsvp to fetch.
     */
    where?: EventRsvpWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EventRsvps to fetch.
     */
    orderBy?: EventRsvpOrderByWithRelationInput | EventRsvpOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for EventRsvps.
     */
    cursor?: EventRsvpWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EventRsvps from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EventRsvps.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EventRsvps.
     */
    distinct?: EventRsvpScalarFieldEnum | EventRsvpScalarFieldEnum[]
  }

  /**
   * EventRsvp findMany
   */
  export type EventRsvpFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventRsvp
     */
    select?: EventRsvpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventRsvp
     */
    omit?: EventRsvpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventRsvpInclude<ExtArgs> | null
    /**
     * Filter, which EventRsvps to fetch.
     */
    where?: EventRsvpWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EventRsvps to fetch.
     */
    orderBy?: EventRsvpOrderByWithRelationInput | EventRsvpOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing EventRsvps.
     */
    cursor?: EventRsvpWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EventRsvps from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EventRsvps.
     */
    skip?: number
    distinct?: EventRsvpScalarFieldEnum | EventRsvpScalarFieldEnum[]
  }

  /**
   * EventRsvp create
   */
  export type EventRsvpCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventRsvp
     */
    select?: EventRsvpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventRsvp
     */
    omit?: EventRsvpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventRsvpInclude<ExtArgs> | null
    /**
     * The data needed to create a EventRsvp.
     */
    data: XOR<EventRsvpCreateInput, EventRsvpUncheckedCreateInput>
  }

  /**
   * EventRsvp createMany
   */
  export type EventRsvpCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many EventRsvps.
     */
    data: EventRsvpCreateManyInput | EventRsvpCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * EventRsvp createManyAndReturn
   */
  export type EventRsvpCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventRsvp
     */
    select?: EventRsvpSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the EventRsvp
     */
    omit?: EventRsvpOmit<ExtArgs> | null
    /**
     * The data used to create many EventRsvps.
     */
    data: EventRsvpCreateManyInput | EventRsvpCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventRsvpIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * EventRsvp update
   */
  export type EventRsvpUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventRsvp
     */
    select?: EventRsvpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventRsvp
     */
    omit?: EventRsvpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventRsvpInclude<ExtArgs> | null
    /**
     * The data needed to update a EventRsvp.
     */
    data: XOR<EventRsvpUpdateInput, EventRsvpUncheckedUpdateInput>
    /**
     * Choose, which EventRsvp to update.
     */
    where: EventRsvpWhereUniqueInput
  }

  /**
   * EventRsvp updateMany
   */
  export type EventRsvpUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update EventRsvps.
     */
    data: XOR<EventRsvpUpdateManyMutationInput, EventRsvpUncheckedUpdateManyInput>
    /**
     * Filter which EventRsvps to update
     */
    where?: EventRsvpWhereInput
    /**
     * Limit how many EventRsvps to update.
     */
    limit?: number
  }

  /**
   * EventRsvp updateManyAndReturn
   */
  export type EventRsvpUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventRsvp
     */
    select?: EventRsvpSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the EventRsvp
     */
    omit?: EventRsvpOmit<ExtArgs> | null
    /**
     * The data used to update EventRsvps.
     */
    data: XOR<EventRsvpUpdateManyMutationInput, EventRsvpUncheckedUpdateManyInput>
    /**
     * Filter which EventRsvps to update
     */
    where?: EventRsvpWhereInput
    /**
     * Limit how many EventRsvps to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventRsvpIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * EventRsvp upsert
   */
  export type EventRsvpUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventRsvp
     */
    select?: EventRsvpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventRsvp
     */
    omit?: EventRsvpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventRsvpInclude<ExtArgs> | null
    /**
     * The filter to search for the EventRsvp to update in case it exists.
     */
    where: EventRsvpWhereUniqueInput
    /**
     * In case the EventRsvp found by the `where` argument doesn't exist, create a new EventRsvp with this data.
     */
    create: XOR<EventRsvpCreateInput, EventRsvpUncheckedCreateInput>
    /**
     * In case the EventRsvp was found with the provided `where` argument, update it with this data.
     */
    update: XOR<EventRsvpUpdateInput, EventRsvpUncheckedUpdateInput>
  }

  /**
   * EventRsvp delete
   */
  export type EventRsvpDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventRsvp
     */
    select?: EventRsvpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventRsvp
     */
    omit?: EventRsvpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventRsvpInclude<ExtArgs> | null
    /**
     * Filter which EventRsvp to delete.
     */
    where: EventRsvpWhereUniqueInput
  }

  /**
   * EventRsvp deleteMany
   */
  export type EventRsvpDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which EventRsvps to delete
     */
    where?: EventRsvpWhereInput
    /**
     * Limit how many EventRsvps to delete.
     */
    limit?: number
  }

  /**
   * EventRsvp without action
   */
  export type EventRsvpDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EventRsvp
     */
    select?: EventRsvpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EventRsvp
     */
    omit?: EventRsvpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EventRsvpInclude<ExtArgs> | null
  }


  /**
   * Model MarketplaceListing
   */

  export type AggregateMarketplaceListing = {
    _count: MarketplaceListingCountAggregateOutputType | null
    _avg: MarketplaceListingAvgAggregateOutputType | null
    _sum: MarketplaceListingSumAggregateOutputType | null
    _min: MarketplaceListingMinAggregateOutputType | null
    _max: MarketplaceListingMaxAggregateOutputType | null
  }

  export type MarketplaceListingAvgAggregateOutputType = {
    priceCents: number | null
  }

  export type MarketplaceListingSumAggregateOutputType = {
    priceCents: number | null
  }

  export type MarketplaceListingMinAggregateOutputType = {
    id: string | null
    sellerId: string | null
    title: string | null
    priceCents: number | null
    currency: string | null
    location: string | null
    status: string | null
    createdAt: Date | null
  }

  export type MarketplaceListingMaxAggregateOutputType = {
    id: string | null
    sellerId: string | null
    title: string | null
    priceCents: number | null
    currency: string | null
    location: string | null
    status: string | null
    createdAt: Date | null
  }

  export type MarketplaceListingCountAggregateOutputType = {
    id: number
    sellerId: number
    title: number
    priceCents: number
    currency: number
    location: number
    status: number
    createdAt: number
    _all: number
  }


  export type MarketplaceListingAvgAggregateInputType = {
    priceCents?: true
  }

  export type MarketplaceListingSumAggregateInputType = {
    priceCents?: true
  }

  export type MarketplaceListingMinAggregateInputType = {
    id?: true
    sellerId?: true
    title?: true
    priceCents?: true
    currency?: true
    location?: true
    status?: true
    createdAt?: true
  }

  export type MarketplaceListingMaxAggregateInputType = {
    id?: true
    sellerId?: true
    title?: true
    priceCents?: true
    currency?: true
    location?: true
    status?: true
    createdAt?: true
  }

  export type MarketplaceListingCountAggregateInputType = {
    id?: true
    sellerId?: true
    title?: true
    priceCents?: true
    currency?: true
    location?: true
    status?: true
    createdAt?: true
    _all?: true
  }

  export type MarketplaceListingAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which MarketplaceListing to aggregate.
     */
    where?: MarketplaceListingWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MarketplaceListings to fetch.
     */
    orderBy?: MarketplaceListingOrderByWithRelationInput | MarketplaceListingOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: MarketplaceListingWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MarketplaceListings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MarketplaceListings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned MarketplaceListings
    **/
    _count?: true | MarketplaceListingCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: MarketplaceListingAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: MarketplaceListingSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: MarketplaceListingMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: MarketplaceListingMaxAggregateInputType
  }

  export type GetMarketplaceListingAggregateType<T extends MarketplaceListingAggregateArgs> = {
        [P in keyof T & keyof AggregateMarketplaceListing]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateMarketplaceListing[P]>
      : GetScalarType<T[P], AggregateMarketplaceListing[P]>
  }




  export type MarketplaceListingGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: MarketplaceListingWhereInput
    orderBy?: MarketplaceListingOrderByWithAggregationInput | MarketplaceListingOrderByWithAggregationInput[]
    by: MarketplaceListingScalarFieldEnum[] | MarketplaceListingScalarFieldEnum
    having?: MarketplaceListingScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: MarketplaceListingCountAggregateInputType | true
    _avg?: MarketplaceListingAvgAggregateInputType
    _sum?: MarketplaceListingSumAggregateInputType
    _min?: MarketplaceListingMinAggregateInputType
    _max?: MarketplaceListingMaxAggregateInputType
  }

  export type MarketplaceListingGroupByOutputType = {
    id: string
    sellerId: string
    title: string
    priceCents: number
    currency: string
    location: string
    status: string
    createdAt: Date
    _count: MarketplaceListingCountAggregateOutputType | null
    _avg: MarketplaceListingAvgAggregateOutputType | null
    _sum: MarketplaceListingSumAggregateOutputType | null
    _min: MarketplaceListingMinAggregateOutputType | null
    _max: MarketplaceListingMaxAggregateOutputType | null
  }

  type GetMarketplaceListingGroupByPayload<T extends MarketplaceListingGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<MarketplaceListingGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof MarketplaceListingGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], MarketplaceListingGroupByOutputType[P]>
            : GetScalarType<T[P], MarketplaceListingGroupByOutputType[P]>
        }
      >
    >


  export type MarketplaceListingSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    sellerId?: boolean
    title?: boolean
    priceCents?: boolean
    currency?: boolean
    location?: boolean
    status?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["marketplaceListing"]>

  export type MarketplaceListingSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    sellerId?: boolean
    title?: boolean
    priceCents?: boolean
    currency?: boolean
    location?: boolean
    status?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["marketplaceListing"]>

  export type MarketplaceListingSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    sellerId?: boolean
    title?: boolean
    priceCents?: boolean
    currency?: boolean
    location?: boolean
    status?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["marketplaceListing"]>

  export type MarketplaceListingSelectScalar = {
    id?: boolean
    sellerId?: boolean
    title?: boolean
    priceCents?: boolean
    currency?: boolean
    location?: boolean
    status?: boolean
    createdAt?: boolean
  }

  export type MarketplaceListingOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "sellerId" | "title" | "priceCents" | "currency" | "location" | "status" | "createdAt", ExtArgs["result"]["marketplaceListing"]>

  export type $MarketplaceListingPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "MarketplaceListing"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      sellerId: string
      title: string
      priceCents: number
      currency: string
      location: string
      status: string
      createdAt: Date
    }, ExtArgs["result"]["marketplaceListing"]>
    composites: {}
  }

  type MarketplaceListingGetPayload<S extends boolean | null | undefined | MarketplaceListingDefaultArgs> = $Result.GetResult<Prisma.$MarketplaceListingPayload, S>

  type MarketplaceListingCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<MarketplaceListingFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: MarketplaceListingCountAggregateInputType | true
    }

  export interface MarketplaceListingDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['MarketplaceListing'], meta: { name: 'MarketplaceListing' } }
    /**
     * Find zero or one MarketplaceListing that matches the filter.
     * @param {MarketplaceListingFindUniqueArgs} args - Arguments to find a MarketplaceListing
     * @example
     * // Get one MarketplaceListing
     * const marketplaceListing = await prisma.marketplaceListing.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends MarketplaceListingFindUniqueArgs>(args: SelectSubset<T, MarketplaceListingFindUniqueArgs<ExtArgs>>): Prisma__MarketplaceListingClient<$Result.GetResult<Prisma.$MarketplaceListingPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one MarketplaceListing that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {MarketplaceListingFindUniqueOrThrowArgs} args - Arguments to find a MarketplaceListing
     * @example
     * // Get one MarketplaceListing
     * const marketplaceListing = await prisma.marketplaceListing.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends MarketplaceListingFindUniqueOrThrowArgs>(args: SelectSubset<T, MarketplaceListingFindUniqueOrThrowArgs<ExtArgs>>): Prisma__MarketplaceListingClient<$Result.GetResult<Prisma.$MarketplaceListingPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first MarketplaceListing that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MarketplaceListingFindFirstArgs} args - Arguments to find a MarketplaceListing
     * @example
     * // Get one MarketplaceListing
     * const marketplaceListing = await prisma.marketplaceListing.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends MarketplaceListingFindFirstArgs>(args?: SelectSubset<T, MarketplaceListingFindFirstArgs<ExtArgs>>): Prisma__MarketplaceListingClient<$Result.GetResult<Prisma.$MarketplaceListingPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first MarketplaceListing that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MarketplaceListingFindFirstOrThrowArgs} args - Arguments to find a MarketplaceListing
     * @example
     * // Get one MarketplaceListing
     * const marketplaceListing = await prisma.marketplaceListing.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends MarketplaceListingFindFirstOrThrowArgs>(args?: SelectSubset<T, MarketplaceListingFindFirstOrThrowArgs<ExtArgs>>): Prisma__MarketplaceListingClient<$Result.GetResult<Prisma.$MarketplaceListingPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more MarketplaceListings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MarketplaceListingFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all MarketplaceListings
     * const marketplaceListings = await prisma.marketplaceListing.findMany()
     * 
     * // Get first 10 MarketplaceListings
     * const marketplaceListings = await prisma.marketplaceListing.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const marketplaceListingWithIdOnly = await prisma.marketplaceListing.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends MarketplaceListingFindManyArgs>(args?: SelectSubset<T, MarketplaceListingFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MarketplaceListingPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a MarketplaceListing.
     * @param {MarketplaceListingCreateArgs} args - Arguments to create a MarketplaceListing.
     * @example
     * // Create one MarketplaceListing
     * const MarketplaceListing = await prisma.marketplaceListing.create({
     *   data: {
     *     // ... data to create a MarketplaceListing
     *   }
     * })
     * 
     */
    create<T extends MarketplaceListingCreateArgs>(args: SelectSubset<T, MarketplaceListingCreateArgs<ExtArgs>>): Prisma__MarketplaceListingClient<$Result.GetResult<Prisma.$MarketplaceListingPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many MarketplaceListings.
     * @param {MarketplaceListingCreateManyArgs} args - Arguments to create many MarketplaceListings.
     * @example
     * // Create many MarketplaceListings
     * const marketplaceListing = await prisma.marketplaceListing.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends MarketplaceListingCreateManyArgs>(args?: SelectSubset<T, MarketplaceListingCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many MarketplaceListings and returns the data saved in the database.
     * @param {MarketplaceListingCreateManyAndReturnArgs} args - Arguments to create many MarketplaceListings.
     * @example
     * // Create many MarketplaceListings
     * const marketplaceListing = await prisma.marketplaceListing.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many MarketplaceListings and only return the `id`
     * const marketplaceListingWithIdOnly = await prisma.marketplaceListing.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends MarketplaceListingCreateManyAndReturnArgs>(args?: SelectSubset<T, MarketplaceListingCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MarketplaceListingPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a MarketplaceListing.
     * @param {MarketplaceListingDeleteArgs} args - Arguments to delete one MarketplaceListing.
     * @example
     * // Delete one MarketplaceListing
     * const MarketplaceListing = await prisma.marketplaceListing.delete({
     *   where: {
     *     // ... filter to delete one MarketplaceListing
     *   }
     * })
     * 
     */
    delete<T extends MarketplaceListingDeleteArgs>(args: SelectSubset<T, MarketplaceListingDeleteArgs<ExtArgs>>): Prisma__MarketplaceListingClient<$Result.GetResult<Prisma.$MarketplaceListingPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one MarketplaceListing.
     * @param {MarketplaceListingUpdateArgs} args - Arguments to update one MarketplaceListing.
     * @example
     * // Update one MarketplaceListing
     * const marketplaceListing = await prisma.marketplaceListing.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends MarketplaceListingUpdateArgs>(args: SelectSubset<T, MarketplaceListingUpdateArgs<ExtArgs>>): Prisma__MarketplaceListingClient<$Result.GetResult<Prisma.$MarketplaceListingPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more MarketplaceListings.
     * @param {MarketplaceListingDeleteManyArgs} args - Arguments to filter MarketplaceListings to delete.
     * @example
     * // Delete a few MarketplaceListings
     * const { count } = await prisma.marketplaceListing.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends MarketplaceListingDeleteManyArgs>(args?: SelectSubset<T, MarketplaceListingDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more MarketplaceListings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MarketplaceListingUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many MarketplaceListings
     * const marketplaceListing = await prisma.marketplaceListing.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends MarketplaceListingUpdateManyArgs>(args: SelectSubset<T, MarketplaceListingUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more MarketplaceListings and returns the data updated in the database.
     * @param {MarketplaceListingUpdateManyAndReturnArgs} args - Arguments to update many MarketplaceListings.
     * @example
     * // Update many MarketplaceListings
     * const marketplaceListing = await prisma.marketplaceListing.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more MarketplaceListings and only return the `id`
     * const marketplaceListingWithIdOnly = await prisma.marketplaceListing.updateManyAndReturn({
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
    updateManyAndReturn<T extends MarketplaceListingUpdateManyAndReturnArgs>(args: SelectSubset<T, MarketplaceListingUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MarketplaceListingPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one MarketplaceListing.
     * @param {MarketplaceListingUpsertArgs} args - Arguments to update or create a MarketplaceListing.
     * @example
     * // Update or create a MarketplaceListing
     * const marketplaceListing = await prisma.marketplaceListing.upsert({
     *   create: {
     *     // ... data to create a MarketplaceListing
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the MarketplaceListing we want to update
     *   }
     * })
     */
    upsert<T extends MarketplaceListingUpsertArgs>(args: SelectSubset<T, MarketplaceListingUpsertArgs<ExtArgs>>): Prisma__MarketplaceListingClient<$Result.GetResult<Prisma.$MarketplaceListingPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of MarketplaceListings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MarketplaceListingCountArgs} args - Arguments to filter MarketplaceListings to count.
     * @example
     * // Count the number of MarketplaceListings
     * const count = await prisma.marketplaceListing.count({
     *   where: {
     *     // ... the filter for the MarketplaceListings we want to count
     *   }
     * })
    **/
    count<T extends MarketplaceListingCountArgs>(
      args?: Subset<T, MarketplaceListingCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], MarketplaceListingCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a MarketplaceListing.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MarketplaceListingAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends MarketplaceListingAggregateArgs>(args: Subset<T, MarketplaceListingAggregateArgs>): Prisma.PrismaPromise<GetMarketplaceListingAggregateType<T>>

    /**
     * Group by MarketplaceListing.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MarketplaceListingGroupByArgs} args - Group by arguments.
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
      T extends MarketplaceListingGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: MarketplaceListingGroupByArgs['orderBy'] }
        : { orderBy?: MarketplaceListingGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, MarketplaceListingGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetMarketplaceListingGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the MarketplaceListing model
   */
  readonly fields: MarketplaceListingFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for MarketplaceListing.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__MarketplaceListingClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the MarketplaceListing model
   */
  interface MarketplaceListingFieldRefs {
    readonly id: FieldRef<"MarketplaceListing", 'String'>
    readonly sellerId: FieldRef<"MarketplaceListing", 'String'>
    readonly title: FieldRef<"MarketplaceListing", 'String'>
    readonly priceCents: FieldRef<"MarketplaceListing", 'Int'>
    readonly currency: FieldRef<"MarketplaceListing", 'String'>
    readonly location: FieldRef<"MarketplaceListing", 'String'>
    readonly status: FieldRef<"MarketplaceListing", 'String'>
    readonly createdAt: FieldRef<"MarketplaceListing", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * MarketplaceListing findUnique
   */
  export type MarketplaceListingFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MarketplaceListing
     */
    select?: MarketplaceListingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MarketplaceListing
     */
    omit?: MarketplaceListingOmit<ExtArgs> | null
    /**
     * Filter, which MarketplaceListing to fetch.
     */
    where: MarketplaceListingWhereUniqueInput
  }

  /**
   * MarketplaceListing findUniqueOrThrow
   */
  export type MarketplaceListingFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MarketplaceListing
     */
    select?: MarketplaceListingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MarketplaceListing
     */
    omit?: MarketplaceListingOmit<ExtArgs> | null
    /**
     * Filter, which MarketplaceListing to fetch.
     */
    where: MarketplaceListingWhereUniqueInput
  }

  /**
   * MarketplaceListing findFirst
   */
  export type MarketplaceListingFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MarketplaceListing
     */
    select?: MarketplaceListingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MarketplaceListing
     */
    omit?: MarketplaceListingOmit<ExtArgs> | null
    /**
     * Filter, which MarketplaceListing to fetch.
     */
    where?: MarketplaceListingWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MarketplaceListings to fetch.
     */
    orderBy?: MarketplaceListingOrderByWithRelationInput | MarketplaceListingOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for MarketplaceListings.
     */
    cursor?: MarketplaceListingWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MarketplaceListings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MarketplaceListings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of MarketplaceListings.
     */
    distinct?: MarketplaceListingScalarFieldEnum | MarketplaceListingScalarFieldEnum[]
  }

  /**
   * MarketplaceListing findFirstOrThrow
   */
  export type MarketplaceListingFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MarketplaceListing
     */
    select?: MarketplaceListingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MarketplaceListing
     */
    omit?: MarketplaceListingOmit<ExtArgs> | null
    /**
     * Filter, which MarketplaceListing to fetch.
     */
    where?: MarketplaceListingWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MarketplaceListings to fetch.
     */
    orderBy?: MarketplaceListingOrderByWithRelationInput | MarketplaceListingOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for MarketplaceListings.
     */
    cursor?: MarketplaceListingWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MarketplaceListings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MarketplaceListings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of MarketplaceListings.
     */
    distinct?: MarketplaceListingScalarFieldEnum | MarketplaceListingScalarFieldEnum[]
  }

  /**
   * MarketplaceListing findMany
   */
  export type MarketplaceListingFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MarketplaceListing
     */
    select?: MarketplaceListingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MarketplaceListing
     */
    omit?: MarketplaceListingOmit<ExtArgs> | null
    /**
     * Filter, which MarketplaceListings to fetch.
     */
    where?: MarketplaceListingWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MarketplaceListings to fetch.
     */
    orderBy?: MarketplaceListingOrderByWithRelationInput | MarketplaceListingOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing MarketplaceListings.
     */
    cursor?: MarketplaceListingWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MarketplaceListings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MarketplaceListings.
     */
    skip?: number
    distinct?: MarketplaceListingScalarFieldEnum | MarketplaceListingScalarFieldEnum[]
  }

  /**
   * MarketplaceListing create
   */
  export type MarketplaceListingCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MarketplaceListing
     */
    select?: MarketplaceListingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MarketplaceListing
     */
    omit?: MarketplaceListingOmit<ExtArgs> | null
    /**
     * The data needed to create a MarketplaceListing.
     */
    data: XOR<MarketplaceListingCreateInput, MarketplaceListingUncheckedCreateInput>
  }

  /**
   * MarketplaceListing createMany
   */
  export type MarketplaceListingCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many MarketplaceListings.
     */
    data: MarketplaceListingCreateManyInput | MarketplaceListingCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * MarketplaceListing createManyAndReturn
   */
  export type MarketplaceListingCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MarketplaceListing
     */
    select?: MarketplaceListingSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the MarketplaceListing
     */
    omit?: MarketplaceListingOmit<ExtArgs> | null
    /**
     * The data used to create many MarketplaceListings.
     */
    data: MarketplaceListingCreateManyInput | MarketplaceListingCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * MarketplaceListing update
   */
  export type MarketplaceListingUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MarketplaceListing
     */
    select?: MarketplaceListingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MarketplaceListing
     */
    omit?: MarketplaceListingOmit<ExtArgs> | null
    /**
     * The data needed to update a MarketplaceListing.
     */
    data: XOR<MarketplaceListingUpdateInput, MarketplaceListingUncheckedUpdateInput>
    /**
     * Choose, which MarketplaceListing to update.
     */
    where: MarketplaceListingWhereUniqueInput
  }

  /**
   * MarketplaceListing updateMany
   */
  export type MarketplaceListingUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update MarketplaceListings.
     */
    data: XOR<MarketplaceListingUpdateManyMutationInput, MarketplaceListingUncheckedUpdateManyInput>
    /**
     * Filter which MarketplaceListings to update
     */
    where?: MarketplaceListingWhereInput
    /**
     * Limit how many MarketplaceListings to update.
     */
    limit?: number
  }

  /**
   * MarketplaceListing updateManyAndReturn
   */
  export type MarketplaceListingUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MarketplaceListing
     */
    select?: MarketplaceListingSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the MarketplaceListing
     */
    omit?: MarketplaceListingOmit<ExtArgs> | null
    /**
     * The data used to update MarketplaceListings.
     */
    data: XOR<MarketplaceListingUpdateManyMutationInput, MarketplaceListingUncheckedUpdateManyInput>
    /**
     * Filter which MarketplaceListings to update
     */
    where?: MarketplaceListingWhereInput
    /**
     * Limit how many MarketplaceListings to update.
     */
    limit?: number
  }

  /**
   * MarketplaceListing upsert
   */
  export type MarketplaceListingUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MarketplaceListing
     */
    select?: MarketplaceListingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MarketplaceListing
     */
    omit?: MarketplaceListingOmit<ExtArgs> | null
    /**
     * The filter to search for the MarketplaceListing to update in case it exists.
     */
    where: MarketplaceListingWhereUniqueInput
    /**
     * In case the MarketplaceListing found by the `where` argument doesn't exist, create a new MarketplaceListing with this data.
     */
    create: XOR<MarketplaceListingCreateInput, MarketplaceListingUncheckedCreateInput>
    /**
     * In case the MarketplaceListing was found with the provided `where` argument, update it with this data.
     */
    update: XOR<MarketplaceListingUpdateInput, MarketplaceListingUncheckedUpdateInput>
  }

  /**
   * MarketplaceListing delete
   */
  export type MarketplaceListingDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MarketplaceListing
     */
    select?: MarketplaceListingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MarketplaceListing
     */
    omit?: MarketplaceListingOmit<ExtArgs> | null
    /**
     * Filter which MarketplaceListing to delete.
     */
    where: MarketplaceListingWhereUniqueInput
  }

  /**
   * MarketplaceListing deleteMany
   */
  export type MarketplaceListingDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which MarketplaceListings to delete
     */
    where?: MarketplaceListingWhereInput
    /**
     * Limit how many MarketplaceListings to delete.
     */
    limit?: number
  }

  /**
   * MarketplaceListing without action
   */
  export type MarketplaceListingDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MarketplaceListing
     */
    select?: MarketplaceListingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the MarketplaceListing
     */
    omit?: MarketplaceListingOmit<ExtArgs> | null
  }


  /**
   * Model CommunityOperation
   */

  export type AggregateCommunityOperation = {
    _count: CommunityOperationCountAggregateOutputType | null
    _min: CommunityOperationMinAggregateOutputType | null
    _max: CommunityOperationMaxAggregateOutputType | null
  }

  export type CommunityOperationMinAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    resourceId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type CommunityOperationMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    resourceId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type CommunityOperationCountAggregateOutputType = {
    id: number
    userId: number
    idempotencyKey: number
    resourceId: number
    action: number
    createdAt: number
    _all: number
  }


  export type CommunityOperationMinAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    resourceId?: true
    action?: true
    createdAt?: true
  }

  export type CommunityOperationMaxAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    resourceId?: true
    action?: true
    createdAt?: true
  }

  export type CommunityOperationCountAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    resourceId?: true
    action?: true
    createdAt?: true
    _all?: true
  }

  export type CommunityOperationAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CommunityOperation to aggregate.
     */
    where?: CommunityOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CommunityOperations to fetch.
     */
    orderBy?: CommunityOperationOrderByWithRelationInput | CommunityOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: CommunityOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CommunityOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CommunityOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned CommunityOperations
    **/
    _count?: true | CommunityOperationCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: CommunityOperationMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: CommunityOperationMaxAggregateInputType
  }

  export type GetCommunityOperationAggregateType<T extends CommunityOperationAggregateArgs> = {
        [P in keyof T & keyof AggregateCommunityOperation]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateCommunityOperation[P]>
      : GetScalarType<T[P], AggregateCommunityOperation[P]>
  }




  export type CommunityOperationGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: CommunityOperationWhereInput
    orderBy?: CommunityOperationOrderByWithAggregationInput | CommunityOperationOrderByWithAggregationInput[]
    by: CommunityOperationScalarFieldEnum[] | CommunityOperationScalarFieldEnum
    having?: CommunityOperationScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: CommunityOperationCountAggregateInputType | true
    _min?: CommunityOperationMinAggregateInputType
    _max?: CommunityOperationMaxAggregateInputType
  }

  export type CommunityOperationGroupByOutputType = {
    id: string
    userId: string
    idempotencyKey: string
    resourceId: string
    action: string
    createdAt: Date
    _count: CommunityOperationCountAggregateOutputType | null
    _min: CommunityOperationMinAggregateOutputType | null
    _max: CommunityOperationMaxAggregateOutputType | null
  }

  type GetCommunityOperationGroupByPayload<T extends CommunityOperationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<CommunityOperationGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof CommunityOperationGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], CommunityOperationGroupByOutputType[P]>
            : GetScalarType<T[P], CommunityOperationGroupByOutputType[P]>
        }
      >
    >


  export type CommunityOperationSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    resourceId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["communityOperation"]>

  export type CommunityOperationSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    resourceId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["communityOperation"]>

  export type CommunityOperationSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    resourceId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["communityOperation"]>

  export type CommunityOperationSelectScalar = {
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    resourceId?: boolean
    action?: boolean
    createdAt?: boolean
  }

  export type CommunityOperationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "idempotencyKey" | "resourceId" | "action" | "createdAt", ExtArgs["result"]["communityOperation"]>

  export type $CommunityOperationPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "CommunityOperation"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      idempotencyKey: string
      resourceId: string
      action: string
      createdAt: Date
    }, ExtArgs["result"]["communityOperation"]>
    composites: {}
  }

  type CommunityOperationGetPayload<S extends boolean | null | undefined | CommunityOperationDefaultArgs> = $Result.GetResult<Prisma.$CommunityOperationPayload, S>

  type CommunityOperationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<CommunityOperationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: CommunityOperationCountAggregateInputType | true
    }

  export interface CommunityOperationDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['CommunityOperation'], meta: { name: 'CommunityOperation' } }
    /**
     * Find zero or one CommunityOperation that matches the filter.
     * @param {CommunityOperationFindUniqueArgs} args - Arguments to find a CommunityOperation
     * @example
     * // Get one CommunityOperation
     * const communityOperation = await prisma.communityOperation.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends CommunityOperationFindUniqueArgs>(args: SelectSubset<T, CommunityOperationFindUniqueArgs<ExtArgs>>): Prisma__CommunityOperationClient<$Result.GetResult<Prisma.$CommunityOperationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one CommunityOperation that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {CommunityOperationFindUniqueOrThrowArgs} args - Arguments to find a CommunityOperation
     * @example
     * // Get one CommunityOperation
     * const communityOperation = await prisma.communityOperation.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends CommunityOperationFindUniqueOrThrowArgs>(args: SelectSubset<T, CommunityOperationFindUniqueOrThrowArgs<ExtArgs>>): Prisma__CommunityOperationClient<$Result.GetResult<Prisma.$CommunityOperationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CommunityOperation that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityOperationFindFirstArgs} args - Arguments to find a CommunityOperation
     * @example
     * // Get one CommunityOperation
     * const communityOperation = await prisma.communityOperation.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends CommunityOperationFindFirstArgs>(args?: SelectSubset<T, CommunityOperationFindFirstArgs<ExtArgs>>): Prisma__CommunityOperationClient<$Result.GetResult<Prisma.$CommunityOperationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first CommunityOperation that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityOperationFindFirstOrThrowArgs} args - Arguments to find a CommunityOperation
     * @example
     * // Get one CommunityOperation
     * const communityOperation = await prisma.communityOperation.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends CommunityOperationFindFirstOrThrowArgs>(args?: SelectSubset<T, CommunityOperationFindFirstOrThrowArgs<ExtArgs>>): Prisma__CommunityOperationClient<$Result.GetResult<Prisma.$CommunityOperationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more CommunityOperations that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityOperationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all CommunityOperations
     * const communityOperations = await prisma.communityOperation.findMany()
     * 
     * // Get first 10 CommunityOperations
     * const communityOperations = await prisma.communityOperation.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const communityOperationWithIdOnly = await prisma.communityOperation.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends CommunityOperationFindManyArgs>(args?: SelectSubset<T, CommunityOperationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CommunityOperationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a CommunityOperation.
     * @param {CommunityOperationCreateArgs} args - Arguments to create a CommunityOperation.
     * @example
     * // Create one CommunityOperation
     * const CommunityOperation = await prisma.communityOperation.create({
     *   data: {
     *     // ... data to create a CommunityOperation
     *   }
     * })
     * 
     */
    create<T extends CommunityOperationCreateArgs>(args: SelectSubset<T, CommunityOperationCreateArgs<ExtArgs>>): Prisma__CommunityOperationClient<$Result.GetResult<Prisma.$CommunityOperationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many CommunityOperations.
     * @param {CommunityOperationCreateManyArgs} args - Arguments to create many CommunityOperations.
     * @example
     * // Create many CommunityOperations
     * const communityOperation = await prisma.communityOperation.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends CommunityOperationCreateManyArgs>(args?: SelectSubset<T, CommunityOperationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many CommunityOperations and returns the data saved in the database.
     * @param {CommunityOperationCreateManyAndReturnArgs} args - Arguments to create many CommunityOperations.
     * @example
     * // Create many CommunityOperations
     * const communityOperation = await prisma.communityOperation.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many CommunityOperations and only return the `id`
     * const communityOperationWithIdOnly = await prisma.communityOperation.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends CommunityOperationCreateManyAndReturnArgs>(args?: SelectSubset<T, CommunityOperationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CommunityOperationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a CommunityOperation.
     * @param {CommunityOperationDeleteArgs} args - Arguments to delete one CommunityOperation.
     * @example
     * // Delete one CommunityOperation
     * const CommunityOperation = await prisma.communityOperation.delete({
     *   where: {
     *     // ... filter to delete one CommunityOperation
     *   }
     * })
     * 
     */
    delete<T extends CommunityOperationDeleteArgs>(args: SelectSubset<T, CommunityOperationDeleteArgs<ExtArgs>>): Prisma__CommunityOperationClient<$Result.GetResult<Prisma.$CommunityOperationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one CommunityOperation.
     * @param {CommunityOperationUpdateArgs} args - Arguments to update one CommunityOperation.
     * @example
     * // Update one CommunityOperation
     * const communityOperation = await prisma.communityOperation.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends CommunityOperationUpdateArgs>(args: SelectSubset<T, CommunityOperationUpdateArgs<ExtArgs>>): Prisma__CommunityOperationClient<$Result.GetResult<Prisma.$CommunityOperationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more CommunityOperations.
     * @param {CommunityOperationDeleteManyArgs} args - Arguments to filter CommunityOperations to delete.
     * @example
     * // Delete a few CommunityOperations
     * const { count } = await prisma.communityOperation.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends CommunityOperationDeleteManyArgs>(args?: SelectSubset<T, CommunityOperationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CommunityOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityOperationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many CommunityOperations
     * const communityOperation = await prisma.communityOperation.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends CommunityOperationUpdateManyArgs>(args: SelectSubset<T, CommunityOperationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more CommunityOperations and returns the data updated in the database.
     * @param {CommunityOperationUpdateManyAndReturnArgs} args - Arguments to update many CommunityOperations.
     * @example
     * // Update many CommunityOperations
     * const communityOperation = await prisma.communityOperation.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more CommunityOperations and only return the `id`
     * const communityOperationWithIdOnly = await prisma.communityOperation.updateManyAndReturn({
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
    updateManyAndReturn<T extends CommunityOperationUpdateManyAndReturnArgs>(args: SelectSubset<T, CommunityOperationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$CommunityOperationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one CommunityOperation.
     * @param {CommunityOperationUpsertArgs} args - Arguments to update or create a CommunityOperation.
     * @example
     * // Update or create a CommunityOperation
     * const communityOperation = await prisma.communityOperation.upsert({
     *   create: {
     *     // ... data to create a CommunityOperation
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the CommunityOperation we want to update
     *   }
     * })
     */
    upsert<T extends CommunityOperationUpsertArgs>(args: SelectSubset<T, CommunityOperationUpsertArgs<ExtArgs>>): Prisma__CommunityOperationClient<$Result.GetResult<Prisma.$CommunityOperationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of CommunityOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityOperationCountArgs} args - Arguments to filter CommunityOperations to count.
     * @example
     * // Count the number of CommunityOperations
     * const count = await prisma.communityOperation.count({
     *   where: {
     *     // ... the filter for the CommunityOperations we want to count
     *   }
     * })
    **/
    count<T extends CommunityOperationCountArgs>(
      args?: Subset<T, CommunityOperationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], CommunityOperationCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a CommunityOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityOperationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends CommunityOperationAggregateArgs>(args: Subset<T, CommunityOperationAggregateArgs>): Prisma.PrismaPromise<GetCommunityOperationAggregateType<T>>

    /**
     * Group by CommunityOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {CommunityOperationGroupByArgs} args - Group by arguments.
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
      T extends CommunityOperationGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: CommunityOperationGroupByArgs['orderBy'] }
        : { orderBy?: CommunityOperationGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, CommunityOperationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetCommunityOperationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the CommunityOperation model
   */
  readonly fields: CommunityOperationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for CommunityOperation.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__CommunityOperationClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the CommunityOperation model
   */
  interface CommunityOperationFieldRefs {
    readonly id: FieldRef<"CommunityOperation", 'String'>
    readonly userId: FieldRef<"CommunityOperation", 'String'>
    readonly idempotencyKey: FieldRef<"CommunityOperation", 'String'>
    readonly resourceId: FieldRef<"CommunityOperation", 'String'>
    readonly action: FieldRef<"CommunityOperation", 'String'>
    readonly createdAt: FieldRef<"CommunityOperation", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * CommunityOperation findUnique
   */
  export type CommunityOperationFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityOperation
     */
    select?: CommunityOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityOperation
     */
    omit?: CommunityOperationOmit<ExtArgs> | null
    /**
     * Filter, which CommunityOperation to fetch.
     */
    where: CommunityOperationWhereUniqueInput
  }

  /**
   * CommunityOperation findUniqueOrThrow
   */
  export type CommunityOperationFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityOperation
     */
    select?: CommunityOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityOperation
     */
    omit?: CommunityOperationOmit<ExtArgs> | null
    /**
     * Filter, which CommunityOperation to fetch.
     */
    where: CommunityOperationWhereUniqueInput
  }

  /**
   * CommunityOperation findFirst
   */
  export type CommunityOperationFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityOperation
     */
    select?: CommunityOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityOperation
     */
    omit?: CommunityOperationOmit<ExtArgs> | null
    /**
     * Filter, which CommunityOperation to fetch.
     */
    where?: CommunityOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CommunityOperations to fetch.
     */
    orderBy?: CommunityOperationOrderByWithRelationInput | CommunityOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CommunityOperations.
     */
    cursor?: CommunityOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CommunityOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CommunityOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CommunityOperations.
     */
    distinct?: CommunityOperationScalarFieldEnum | CommunityOperationScalarFieldEnum[]
  }

  /**
   * CommunityOperation findFirstOrThrow
   */
  export type CommunityOperationFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityOperation
     */
    select?: CommunityOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityOperation
     */
    omit?: CommunityOperationOmit<ExtArgs> | null
    /**
     * Filter, which CommunityOperation to fetch.
     */
    where?: CommunityOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CommunityOperations to fetch.
     */
    orderBy?: CommunityOperationOrderByWithRelationInput | CommunityOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for CommunityOperations.
     */
    cursor?: CommunityOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CommunityOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CommunityOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of CommunityOperations.
     */
    distinct?: CommunityOperationScalarFieldEnum | CommunityOperationScalarFieldEnum[]
  }

  /**
   * CommunityOperation findMany
   */
  export type CommunityOperationFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityOperation
     */
    select?: CommunityOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityOperation
     */
    omit?: CommunityOperationOmit<ExtArgs> | null
    /**
     * Filter, which CommunityOperations to fetch.
     */
    where?: CommunityOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of CommunityOperations to fetch.
     */
    orderBy?: CommunityOperationOrderByWithRelationInput | CommunityOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing CommunityOperations.
     */
    cursor?: CommunityOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` CommunityOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` CommunityOperations.
     */
    skip?: number
    distinct?: CommunityOperationScalarFieldEnum | CommunityOperationScalarFieldEnum[]
  }

  /**
   * CommunityOperation create
   */
  export type CommunityOperationCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityOperation
     */
    select?: CommunityOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityOperation
     */
    omit?: CommunityOperationOmit<ExtArgs> | null
    /**
     * The data needed to create a CommunityOperation.
     */
    data: XOR<CommunityOperationCreateInput, CommunityOperationUncheckedCreateInput>
  }

  /**
   * CommunityOperation createMany
   */
  export type CommunityOperationCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many CommunityOperations.
     */
    data: CommunityOperationCreateManyInput | CommunityOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CommunityOperation createManyAndReturn
   */
  export type CommunityOperationCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityOperation
     */
    select?: CommunityOperationSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityOperation
     */
    omit?: CommunityOperationOmit<ExtArgs> | null
    /**
     * The data used to create many CommunityOperations.
     */
    data: CommunityOperationCreateManyInput | CommunityOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * CommunityOperation update
   */
  export type CommunityOperationUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityOperation
     */
    select?: CommunityOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityOperation
     */
    omit?: CommunityOperationOmit<ExtArgs> | null
    /**
     * The data needed to update a CommunityOperation.
     */
    data: XOR<CommunityOperationUpdateInput, CommunityOperationUncheckedUpdateInput>
    /**
     * Choose, which CommunityOperation to update.
     */
    where: CommunityOperationWhereUniqueInput
  }

  /**
   * CommunityOperation updateMany
   */
  export type CommunityOperationUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update CommunityOperations.
     */
    data: XOR<CommunityOperationUpdateManyMutationInput, CommunityOperationUncheckedUpdateManyInput>
    /**
     * Filter which CommunityOperations to update
     */
    where?: CommunityOperationWhereInput
    /**
     * Limit how many CommunityOperations to update.
     */
    limit?: number
  }

  /**
   * CommunityOperation updateManyAndReturn
   */
  export type CommunityOperationUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityOperation
     */
    select?: CommunityOperationSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityOperation
     */
    omit?: CommunityOperationOmit<ExtArgs> | null
    /**
     * The data used to update CommunityOperations.
     */
    data: XOR<CommunityOperationUpdateManyMutationInput, CommunityOperationUncheckedUpdateManyInput>
    /**
     * Filter which CommunityOperations to update
     */
    where?: CommunityOperationWhereInput
    /**
     * Limit how many CommunityOperations to update.
     */
    limit?: number
  }

  /**
   * CommunityOperation upsert
   */
  export type CommunityOperationUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityOperation
     */
    select?: CommunityOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityOperation
     */
    omit?: CommunityOperationOmit<ExtArgs> | null
    /**
     * The filter to search for the CommunityOperation to update in case it exists.
     */
    where: CommunityOperationWhereUniqueInput
    /**
     * In case the CommunityOperation found by the `where` argument doesn't exist, create a new CommunityOperation with this data.
     */
    create: XOR<CommunityOperationCreateInput, CommunityOperationUncheckedCreateInput>
    /**
     * In case the CommunityOperation was found with the provided `where` argument, update it with this data.
     */
    update: XOR<CommunityOperationUpdateInput, CommunityOperationUncheckedUpdateInput>
  }

  /**
   * CommunityOperation delete
   */
  export type CommunityOperationDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityOperation
     */
    select?: CommunityOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityOperation
     */
    omit?: CommunityOperationOmit<ExtArgs> | null
    /**
     * Filter which CommunityOperation to delete.
     */
    where: CommunityOperationWhereUniqueInput
  }

  /**
   * CommunityOperation deleteMany
   */
  export type CommunityOperationDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which CommunityOperations to delete
     */
    where?: CommunityOperationWhereInput
    /**
     * Limit how many CommunityOperations to delete.
     */
    limit?: number
  }

  /**
   * CommunityOperation without action
   */
  export type CommunityOperationDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the CommunityOperation
     */
    select?: CommunityOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the CommunityOperation
     */
    omit?: CommunityOperationOmit<ExtArgs> | null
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


  export const CommunityScalarFieldEnum: {
    id: 'id',
    slug: 'slug',
    name: 'name',
    description: 'description',
    ownerId: 'ownerId',
    topics: 'topics',
    rules: 'rules',
    createdAt: 'createdAt'
  };

  export type CommunityScalarFieldEnum = (typeof CommunityScalarFieldEnum)[keyof typeof CommunityScalarFieldEnum]


  export const CommunityMemberScalarFieldEnum: {
    communityId: 'communityId',
    userId: 'userId',
    role: 'role',
    joinedAt: 'joinedAt'
  };

  export type CommunityMemberScalarFieldEnum = (typeof CommunityMemberScalarFieldEnum)[keyof typeof CommunityMemberScalarFieldEnum]


  export const ModerationItemScalarFieldEnum: {
    id: 'id',
    communityId: 'communityId',
    reporterId: 'reporterId',
    targetType: 'targetType',
    targetId: 'targetId',
    reason: 'reason',
    status: 'status',
    resolvedBy: 'resolvedBy',
    note: 'note',
    createdAt: 'createdAt',
    resolvedAt: 'resolvedAt'
  };

  export type ModerationItemScalarFieldEnum = (typeof ModerationItemScalarFieldEnum)[keyof typeof ModerationItemScalarFieldEnum]


  export const CreatorPageScalarFieldEnum: {
    id: 'id',
    slug: 'slug',
    title: 'title',
    category: 'category',
    ownerId: 'ownerId',
    viewsCount: 'viewsCount',
    followsCount: 'followsCount',
    clicksCount: 'clicksCount',
    createdAt: 'createdAt'
  };

  export type CreatorPageScalarFieldEnum = (typeof CreatorPageScalarFieldEnum)[keyof typeof CreatorPageScalarFieldEnum]


  export const CommunityEventScalarFieldEnum: {
    id: 'id',
    communityId: 'communityId',
    hostId: 'hostId',
    title: 'title',
    startsAt: 'startsAt',
    timezone: 'timezone',
    location: 'location',
    createdAt: 'createdAt'
  };

  export type CommunityEventScalarFieldEnum = (typeof CommunityEventScalarFieldEnum)[keyof typeof CommunityEventScalarFieldEnum]


  export const EventRsvpScalarFieldEnum: {
    eventId: 'eventId',
    userId: 'userId',
    status: 'status',
    updatedAt: 'updatedAt'
  };

  export type EventRsvpScalarFieldEnum = (typeof EventRsvpScalarFieldEnum)[keyof typeof EventRsvpScalarFieldEnum]


  export const MarketplaceListingScalarFieldEnum: {
    id: 'id',
    sellerId: 'sellerId',
    title: 'title',
    priceCents: 'priceCents',
    currency: 'currency',
    location: 'location',
    status: 'status',
    createdAt: 'createdAt'
  };

  export type MarketplaceListingScalarFieldEnum = (typeof MarketplaceListingScalarFieldEnum)[keyof typeof MarketplaceListingScalarFieldEnum]


  export const CommunityOperationScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    idempotencyKey: 'idempotencyKey',
    resourceId: 'resourceId',
    action: 'action',
    createdAt: 'createdAt'
  };

  export type CommunityOperationScalarFieldEnum = (typeof CommunityOperationScalarFieldEnum)[keyof typeof CommunityOperationScalarFieldEnum]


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


  export type CommunityWhereInput = {
    AND?: CommunityWhereInput | CommunityWhereInput[]
    OR?: CommunityWhereInput[]
    NOT?: CommunityWhereInput | CommunityWhereInput[]
    id?: UuidFilter<"Community"> | string
    slug?: StringFilter<"Community"> | string
    name?: StringFilter<"Community"> | string
    description?: StringFilter<"Community"> | string
    ownerId?: UuidFilter<"Community"> | string
    topics?: StringNullableListFilter<"Community">
    rules?: StringNullableListFilter<"Community">
    createdAt?: DateTimeFilter<"Community"> | Date | string
    members?: CommunityMemberListRelationFilter
    queueItems?: ModerationItemListRelationFilter
  }

  export type CommunityOrderByWithRelationInput = {
    id?: SortOrder
    slug?: SortOrder
    name?: SortOrder
    description?: SortOrder
    ownerId?: SortOrder
    topics?: SortOrder
    rules?: SortOrder
    createdAt?: SortOrder
    members?: CommunityMemberOrderByRelationAggregateInput
    queueItems?: ModerationItemOrderByRelationAggregateInput
  }

  export type CommunityWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    slug?: string
    AND?: CommunityWhereInput | CommunityWhereInput[]
    OR?: CommunityWhereInput[]
    NOT?: CommunityWhereInput | CommunityWhereInput[]
    name?: StringFilter<"Community"> | string
    description?: StringFilter<"Community"> | string
    ownerId?: UuidFilter<"Community"> | string
    topics?: StringNullableListFilter<"Community">
    rules?: StringNullableListFilter<"Community">
    createdAt?: DateTimeFilter<"Community"> | Date | string
    members?: CommunityMemberListRelationFilter
    queueItems?: ModerationItemListRelationFilter
  }, "id" | "slug">

  export type CommunityOrderByWithAggregationInput = {
    id?: SortOrder
    slug?: SortOrder
    name?: SortOrder
    description?: SortOrder
    ownerId?: SortOrder
    topics?: SortOrder
    rules?: SortOrder
    createdAt?: SortOrder
    _count?: CommunityCountOrderByAggregateInput
    _max?: CommunityMaxOrderByAggregateInput
    _min?: CommunityMinOrderByAggregateInput
  }

  export type CommunityScalarWhereWithAggregatesInput = {
    AND?: CommunityScalarWhereWithAggregatesInput | CommunityScalarWhereWithAggregatesInput[]
    OR?: CommunityScalarWhereWithAggregatesInput[]
    NOT?: CommunityScalarWhereWithAggregatesInput | CommunityScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"Community"> | string
    slug?: StringWithAggregatesFilter<"Community"> | string
    name?: StringWithAggregatesFilter<"Community"> | string
    description?: StringWithAggregatesFilter<"Community"> | string
    ownerId?: UuidWithAggregatesFilter<"Community"> | string
    topics?: StringNullableListFilter<"Community">
    rules?: StringNullableListFilter<"Community">
    createdAt?: DateTimeWithAggregatesFilter<"Community"> | Date | string
  }

  export type CommunityMemberWhereInput = {
    AND?: CommunityMemberWhereInput | CommunityMemberWhereInput[]
    OR?: CommunityMemberWhereInput[]
    NOT?: CommunityMemberWhereInput | CommunityMemberWhereInput[]
    communityId?: UuidFilter<"CommunityMember"> | string
    userId?: UuidFilter<"CommunityMember"> | string
    role?: StringFilter<"CommunityMember"> | string
    joinedAt?: DateTimeFilter<"CommunityMember"> | Date | string
    community?: XOR<CommunityScalarRelationFilter, CommunityWhereInput>
  }

  export type CommunityMemberOrderByWithRelationInput = {
    communityId?: SortOrder
    userId?: SortOrder
    role?: SortOrder
    joinedAt?: SortOrder
    community?: CommunityOrderByWithRelationInput
  }

  export type CommunityMemberWhereUniqueInput = Prisma.AtLeast<{
    communityId_userId?: CommunityMemberCommunityIdUserIdCompoundUniqueInput
    AND?: CommunityMemberWhereInput | CommunityMemberWhereInput[]
    OR?: CommunityMemberWhereInput[]
    NOT?: CommunityMemberWhereInput | CommunityMemberWhereInput[]
    communityId?: UuidFilter<"CommunityMember"> | string
    userId?: UuidFilter<"CommunityMember"> | string
    role?: StringFilter<"CommunityMember"> | string
    joinedAt?: DateTimeFilter<"CommunityMember"> | Date | string
    community?: XOR<CommunityScalarRelationFilter, CommunityWhereInput>
  }, "communityId_userId">

  export type CommunityMemberOrderByWithAggregationInput = {
    communityId?: SortOrder
    userId?: SortOrder
    role?: SortOrder
    joinedAt?: SortOrder
    _count?: CommunityMemberCountOrderByAggregateInput
    _max?: CommunityMemberMaxOrderByAggregateInput
    _min?: CommunityMemberMinOrderByAggregateInput
  }

  export type CommunityMemberScalarWhereWithAggregatesInput = {
    AND?: CommunityMemberScalarWhereWithAggregatesInput | CommunityMemberScalarWhereWithAggregatesInput[]
    OR?: CommunityMemberScalarWhereWithAggregatesInput[]
    NOT?: CommunityMemberScalarWhereWithAggregatesInput | CommunityMemberScalarWhereWithAggregatesInput[]
    communityId?: UuidWithAggregatesFilter<"CommunityMember"> | string
    userId?: UuidWithAggregatesFilter<"CommunityMember"> | string
    role?: StringWithAggregatesFilter<"CommunityMember"> | string
    joinedAt?: DateTimeWithAggregatesFilter<"CommunityMember"> | Date | string
  }

  export type ModerationItemWhereInput = {
    AND?: ModerationItemWhereInput | ModerationItemWhereInput[]
    OR?: ModerationItemWhereInput[]
    NOT?: ModerationItemWhereInput | ModerationItemWhereInput[]
    id?: UuidFilter<"ModerationItem"> | string
    communityId?: UuidFilter<"ModerationItem"> | string
    reporterId?: UuidFilter<"ModerationItem"> | string
    targetType?: StringFilter<"ModerationItem"> | string
    targetId?: UuidFilter<"ModerationItem"> | string
    reason?: StringFilter<"ModerationItem"> | string
    status?: StringFilter<"ModerationItem"> | string
    resolvedBy?: UuidNullableFilter<"ModerationItem"> | string | null
    note?: StringNullableFilter<"ModerationItem"> | string | null
    createdAt?: DateTimeFilter<"ModerationItem"> | Date | string
    resolvedAt?: DateTimeNullableFilter<"ModerationItem"> | Date | string | null
    community?: XOR<CommunityScalarRelationFilter, CommunityWhereInput>
  }

  export type ModerationItemOrderByWithRelationInput = {
    id?: SortOrder
    communityId?: SortOrder
    reporterId?: SortOrder
    targetType?: SortOrder
    targetId?: SortOrder
    reason?: SortOrder
    status?: SortOrder
    resolvedBy?: SortOrderInput | SortOrder
    note?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    resolvedAt?: SortOrderInput | SortOrder
    community?: CommunityOrderByWithRelationInput
  }

  export type ModerationItemWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: ModerationItemWhereInput | ModerationItemWhereInput[]
    OR?: ModerationItemWhereInput[]
    NOT?: ModerationItemWhereInput | ModerationItemWhereInput[]
    communityId?: UuidFilter<"ModerationItem"> | string
    reporterId?: UuidFilter<"ModerationItem"> | string
    targetType?: StringFilter<"ModerationItem"> | string
    targetId?: UuidFilter<"ModerationItem"> | string
    reason?: StringFilter<"ModerationItem"> | string
    status?: StringFilter<"ModerationItem"> | string
    resolvedBy?: UuidNullableFilter<"ModerationItem"> | string | null
    note?: StringNullableFilter<"ModerationItem"> | string | null
    createdAt?: DateTimeFilter<"ModerationItem"> | Date | string
    resolvedAt?: DateTimeNullableFilter<"ModerationItem"> | Date | string | null
    community?: XOR<CommunityScalarRelationFilter, CommunityWhereInput>
  }, "id">

  export type ModerationItemOrderByWithAggregationInput = {
    id?: SortOrder
    communityId?: SortOrder
    reporterId?: SortOrder
    targetType?: SortOrder
    targetId?: SortOrder
    reason?: SortOrder
    status?: SortOrder
    resolvedBy?: SortOrderInput | SortOrder
    note?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    resolvedAt?: SortOrderInput | SortOrder
    _count?: ModerationItemCountOrderByAggregateInput
    _max?: ModerationItemMaxOrderByAggregateInput
    _min?: ModerationItemMinOrderByAggregateInput
  }

  export type ModerationItemScalarWhereWithAggregatesInput = {
    AND?: ModerationItemScalarWhereWithAggregatesInput | ModerationItemScalarWhereWithAggregatesInput[]
    OR?: ModerationItemScalarWhereWithAggregatesInput[]
    NOT?: ModerationItemScalarWhereWithAggregatesInput | ModerationItemScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"ModerationItem"> | string
    communityId?: UuidWithAggregatesFilter<"ModerationItem"> | string
    reporterId?: UuidWithAggregatesFilter<"ModerationItem"> | string
    targetType?: StringWithAggregatesFilter<"ModerationItem"> | string
    targetId?: UuidWithAggregatesFilter<"ModerationItem"> | string
    reason?: StringWithAggregatesFilter<"ModerationItem"> | string
    status?: StringWithAggregatesFilter<"ModerationItem"> | string
    resolvedBy?: UuidNullableWithAggregatesFilter<"ModerationItem"> | string | null
    note?: StringNullableWithAggregatesFilter<"ModerationItem"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"ModerationItem"> | Date | string
    resolvedAt?: DateTimeNullableWithAggregatesFilter<"ModerationItem"> | Date | string | null
  }

  export type CreatorPageWhereInput = {
    AND?: CreatorPageWhereInput | CreatorPageWhereInput[]
    OR?: CreatorPageWhereInput[]
    NOT?: CreatorPageWhereInput | CreatorPageWhereInput[]
    id?: UuidFilter<"CreatorPage"> | string
    slug?: StringFilter<"CreatorPage"> | string
    title?: StringFilter<"CreatorPage"> | string
    category?: StringFilter<"CreatorPage"> | string
    ownerId?: UuidFilter<"CreatorPage"> | string
    viewsCount?: IntFilter<"CreatorPage"> | number
    followsCount?: IntFilter<"CreatorPage"> | number
    clicksCount?: IntFilter<"CreatorPage"> | number
    createdAt?: DateTimeFilter<"CreatorPage"> | Date | string
  }

  export type CreatorPageOrderByWithRelationInput = {
    id?: SortOrder
    slug?: SortOrder
    title?: SortOrder
    category?: SortOrder
    ownerId?: SortOrder
    viewsCount?: SortOrder
    followsCount?: SortOrder
    clicksCount?: SortOrder
    createdAt?: SortOrder
  }

  export type CreatorPageWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    slug?: string
    AND?: CreatorPageWhereInput | CreatorPageWhereInput[]
    OR?: CreatorPageWhereInput[]
    NOT?: CreatorPageWhereInput | CreatorPageWhereInput[]
    title?: StringFilter<"CreatorPage"> | string
    category?: StringFilter<"CreatorPage"> | string
    ownerId?: UuidFilter<"CreatorPage"> | string
    viewsCount?: IntFilter<"CreatorPage"> | number
    followsCount?: IntFilter<"CreatorPage"> | number
    clicksCount?: IntFilter<"CreatorPage"> | number
    createdAt?: DateTimeFilter<"CreatorPage"> | Date | string
  }, "id" | "slug">

  export type CreatorPageOrderByWithAggregationInput = {
    id?: SortOrder
    slug?: SortOrder
    title?: SortOrder
    category?: SortOrder
    ownerId?: SortOrder
    viewsCount?: SortOrder
    followsCount?: SortOrder
    clicksCount?: SortOrder
    createdAt?: SortOrder
    _count?: CreatorPageCountOrderByAggregateInput
    _avg?: CreatorPageAvgOrderByAggregateInput
    _max?: CreatorPageMaxOrderByAggregateInput
    _min?: CreatorPageMinOrderByAggregateInput
    _sum?: CreatorPageSumOrderByAggregateInput
  }

  export type CreatorPageScalarWhereWithAggregatesInput = {
    AND?: CreatorPageScalarWhereWithAggregatesInput | CreatorPageScalarWhereWithAggregatesInput[]
    OR?: CreatorPageScalarWhereWithAggregatesInput[]
    NOT?: CreatorPageScalarWhereWithAggregatesInput | CreatorPageScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"CreatorPage"> | string
    slug?: StringWithAggregatesFilter<"CreatorPage"> | string
    title?: StringWithAggregatesFilter<"CreatorPage"> | string
    category?: StringWithAggregatesFilter<"CreatorPage"> | string
    ownerId?: UuidWithAggregatesFilter<"CreatorPage"> | string
    viewsCount?: IntWithAggregatesFilter<"CreatorPage"> | number
    followsCount?: IntWithAggregatesFilter<"CreatorPage"> | number
    clicksCount?: IntWithAggregatesFilter<"CreatorPage"> | number
    createdAt?: DateTimeWithAggregatesFilter<"CreatorPage"> | Date | string
  }

  export type CommunityEventWhereInput = {
    AND?: CommunityEventWhereInput | CommunityEventWhereInput[]
    OR?: CommunityEventWhereInput[]
    NOT?: CommunityEventWhereInput | CommunityEventWhereInput[]
    id?: UuidFilter<"CommunityEvent"> | string
    communityId?: UuidNullableFilter<"CommunityEvent"> | string | null
    hostId?: UuidFilter<"CommunityEvent"> | string
    title?: StringFilter<"CommunityEvent"> | string
    startsAt?: DateTimeFilter<"CommunityEvent"> | Date | string
    timezone?: StringFilter<"CommunityEvent"> | string
    location?: StringFilter<"CommunityEvent"> | string
    createdAt?: DateTimeFilter<"CommunityEvent"> | Date | string
    rsvps?: EventRsvpListRelationFilter
  }

  export type CommunityEventOrderByWithRelationInput = {
    id?: SortOrder
    communityId?: SortOrderInput | SortOrder
    hostId?: SortOrder
    title?: SortOrder
    startsAt?: SortOrder
    timezone?: SortOrder
    location?: SortOrder
    createdAt?: SortOrder
    rsvps?: EventRsvpOrderByRelationAggregateInput
  }

  export type CommunityEventWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: CommunityEventWhereInput | CommunityEventWhereInput[]
    OR?: CommunityEventWhereInput[]
    NOT?: CommunityEventWhereInput | CommunityEventWhereInput[]
    communityId?: UuidNullableFilter<"CommunityEvent"> | string | null
    hostId?: UuidFilter<"CommunityEvent"> | string
    title?: StringFilter<"CommunityEvent"> | string
    startsAt?: DateTimeFilter<"CommunityEvent"> | Date | string
    timezone?: StringFilter<"CommunityEvent"> | string
    location?: StringFilter<"CommunityEvent"> | string
    createdAt?: DateTimeFilter<"CommunityEvent"> | Date | string
    rsvps?: EventRsvpListRelationFilter
  }, "id">

  export type CommunityEventOrderByWithAggregationInput = {
    id?: SortOrder
    communityId?: SortOrderInput | SortOrder
    hostId?: SortOrder
    title?: SortOrder
    startsAt?: SortOrder
    timezone?: SortOrder
    location?: SortOrder
    createdAt?: SortOrder
    _count?: CommunityEventCountOrderByAggregateInput
    _max?: CommunityEventMaxOrderByAggregateInput
    _min?: CommunityEventMinOrderByAggregateInput
  }

  export type CommunityEventScalarWhereWithAggregatesInput = {
    AND?: CommunityEventScalarWhereWithAggregatesInput | CommunityEventScalarWhereWithAggregatesInput[]
    OR?: CommunityEventScalarWhereWithAggregatesInput[]
    NOT?: CommunityEventScalarWhereWithAggregatesInput | CommunityEventScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"CommunityEvent"> | string
    communityId?: UuidNullableWithAggregatesFilter<"CommunityEvent"> | string | null
    hostId?: UuidWithAggregatesFilter<"CommunityEvent"> | string
    title?: StringWithAggregatesFilter<"CommunityEvent"> | string
    startsAt?: DateTimeWithAggregatesFilter<"CommunityEvent"> | Date | string
    timezone?: StringWithAggregatesFilter<"CommunityEvent"> | string
    location?: StringWithAggregatesFilter<"CommunityEvent"> | string
    createdAt?: DateTimeWithAggregatesFilter<"CommunityEvent"> | Date | string
  }

  export type EventRsvpWhereInput = {
    AND?: EventRsvpWhereInput | EventRsvpWhereInput[]
    OR?: EventRsvpWhereInput[]
    NOT?: EventRsvpWhereInput | EventRsvpWhereInput[]
    eventId?: UuidFilter<"EventRsvp"> | string
    userId?: UuidFilter<"EventRsvp"> | string
    status?: StringFilter<"EventRsvp"> | string
    updatedAt?: DateTimeFilter<"EventRsvp"> | Date | string
    event?: XOR<CommunityEventScalarRelationFilter, CommunityEventWhereInput>
  }

  export type EventRsvpOrderByWithRelationInput = {
    eventId?: SortOrder
    userId?: SortOrder
    status?: SortOrder
    updatedAt?: SortOrder
    event?: CommunityEventOrderByWithRelationInput
  }

  export type EventRsvpWhereUniqueInput = Prisma.AtLeast<{
    eventId_userId?: EventRsvpEventIdUserIdCompoundUniqueInput
    AND?: EventRsvpWhereInput | EventRsvpWhereInput[]
    OR?: EventRsvpWhereInput[]
    NOT?: EventRsvpWhereInput | EventRsvpWhereInput[]
    eventId?: UuidFilter<"EventRsvp"> | string
    userId?: UuidFilter<"EventRsvp"> | string
    status?: StringFilter<"EventRsvp"> | string
    updatedAt?: DateTimeFilter<"EventRsvp"> | Date | string
    event?: XOR<CommunityEventScalarRelationFilter, CommunityEventWhereInput>
  }, "eventId_userId">

  export type EventRsvpOrderByWithAggregationInput = {
    eventId?: SortOrder
    userId?: SortOrder
    status?: SortOrder
    updatedAt?: SortOrder
    _count?: EventRsvpCountOrderByAggregateInput
    _max?: EventRsvpMaxOrderByAggregateInput
    _min?: EventRsvpMinOrderByAggregateInput
  }

  export type EventRsvpScalarWhereWithAggregatesInput = {
    AND?: EventRsvpScalarWhereWithAggregatesInput | EventRsvpScalarWhereWithAggregatesInput[]
    OR?: EventRsvpScalarWhereWithAggregatesInput[]
    NOT?: EventRsvpScalarWhereWithAggregatesInput | EventRsvpScalarWhereWithAggregatesInput[]
    eventId?: UuidWithAggregatesFilter<"EventRsvp"> | string
    userId?: UuidWithAggregatesFilter<"EventRsvp"> | string
    status?: StringWithAggregatesFilter<"EventRsvp"> | string
    updatedAt?: DateTimeWithAggregatesFilter<"EventRsvp"> | Date | string
  }

  export type MarketplaceListingWhereInput = {
    AND?: MarketplaceListingWhereInput | MarketplaceListingWhereInput[]
    OR?: MarketplaceListingWhereInput[]
    NOT?: MarketplaceListingWhereInput | MarketplaceListingWhereInput[]
    id?: UuidFilter<"MarketplaceListing"> | string
    sellerId?: UuidFilter<"MarketplaceListing"> | string
    title?: StringFilter<"MarketplaceListing"> | string
    priceCents?: IntFilter<"MarketplaceListing"> | number
    currency?: StringFilter<"MarketplaceListing"> | string
    location?: StringFilter<"MarketplaceListing"> | string
    status?: StringFilter<"MarketplaceListing"> | string
    createdAt?: DateTimeFilter<"MarketplaceListing"> | Date | string
  }

  export type MarketplaceListingOrderByWithRelationInput = {
    id?: SortOrder
    sellerId?: SortOrder
    title?: SortOrder
    priceCents?: SortOrder
    currency?: SortOrder
    location?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
  }

  export type MarketplaceListingWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: MarketplaceListingWhereInput | MarketplaceListingWhereInput[]
    OR?: MarketplaceListingWhereInput[]
    NOT?: MarketplaceListingWhereInput | MarketplaceListingWhereInput[]
    sellerId?: UuidFilter<"MarketplaceListing"> | string
    title?: StringFilter<"MarketplaceListing"> | string
    priceCents?: IntFilter<"MarketplaceListing"> | number
    currency?: StringFilter<"MarketplaceListing"> | string
    location?: StringFilter<"MarketplaceListing"> | string
    status?: StringFilter<"MarketplaceListing"> | string
    createdAt?: DateTimeFilter<"MarketplaceListing"> | Date | string
  }, "id">

  export type MarketplaceListingOrderByWithAggregationInput = {
    id?: SortOrder
    sellerId?: SortOrder
    title?: SortOrder
    priceCents?: SortOrder
    currency?: SortOrder
    location?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
    _count?: MarketplaceListingCountOrderByAggregateInput
    _avg?: MarketplaceListingAvgOrderByAggregateInput
    _max?: MarketplaceListingMaxOrderByAggregateInput
    _min?: MarketplaceListingMinOrderByAggregateInput
    _sum?: MarketplaceListingSumOrderByAggregateInput
  }

  export type MarketplaceListingScalarWhereWithAggregatesInput = {
    AND?: MarketplaceListingScalarWhereWithAggregatesInput | MarketplaceListingScalarWhereWithAggregatesInput[]
    OR?: MarketplaceListingScalarWhereWithAggregatesInput[]
    NOT?: MarketplaceListingScalarWhereWithAggregatesInput | MarketplaceListingScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"MarketplaceListing"> | string
    sellerId?: UuidWithAggregatesFilter<"MarketplaceListing"> | string
    title?: StringWithAggregatesFilter<"MarketplaceListing"> | string
    priceCents?: IntWithAggregatesFilter<"MarketplaceListing"> | number
    currency?: StringWithAggregatesFilter<"MarketplaceListing"> | string
    location?: StringWithAggregatesFilter<"MarketplaceListing"> | string
    status?: StringWithAggregatesFilter<"MarketplaceListing"> | string
    createdAt?: DateTimeWithAggregatesFilter<"MarketplaceListing"> | Date | string
  }

  export type CommunityOperationWhereInput = {
    AND?: CommunityOperationWhereInput | CommunityOperationWhereInput[]
    OR?: CommunityOperationWhereInput[]
    NOT?: CommunityOperationWhereInput | CommunityOperationWhereInput[]
    id?: UuidFilter<"CommunityOperation"> | string
    userId?: UuidFilter<"CommunityOperation"> | string
    idempotencyKey?: UuidFilter<"CommunityOperation"> | string
    resourceId?: UuidFilter<"CommunityOperation"> | string
    action?: StringFilter<"CommunityOperation"> | string
    createdAt?: DateTimeFilter<"CommunityOperation"> | Date | string
  }

  export type CommunityOperationOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    resourceId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type CommunityOperationWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    userId_idempotencyKey?: CommunityOperationUserIdIdempotencyKeyCompoundUniqueInput
    AND?: CommunityOperationWhereInput | CommunityOperationWhereInput[]
    OR?: CommunityOperationWhereInput[]
    NOT?: CommunityOperationWhereInput | CommunityOperationWhereInput[]
    userId?: UuidFilter<"CommunityOperation"> | string
    idempotencyKey?: UuidFilter<"CommunityOperation"> | string
    resourceId?: UuidFilter<"CommunityOperation"> | string
    action?: StringFilter<"CommunityOperation"> | string
    createdAt?: DateTimeFilter<"CommunityOperation"> | Date | string
  }, "id" | "userId_idempotencyKey">

  export type CommunityOperationOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    resourceId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
    _count?: CommunityOperationCountOrderByAggregateInput
    _max?: CommunityOperationMaxOrderByAggregateInput
    _min?: CommunityOperationMinOrderByAggregateInput
  }

  export type CommunityOperationScalarWhereWithAggregatesInput = {
    AND?: CommunityOperationScalarWhereWithAggregatesInput | CommunityOperationScalarWhereWithAggregatesInput[]
    OR?: CommunityOperationScalarWhereWithAggregatesInput[]
    NOT?: CommunityOperationScalarWhereWithAggregatesInput | CommunityOperationScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"CommunityOperation"> | string
    userId?: UuidWithAggregatesFilter<"CommunityOperation"> | string
    idempotencyKey?: UuidWithAggregatesFilter<"CommunityOperation"> | string
    resourceId?: UuidWithAggregatesFilter<"CommunityOperation"> | string
    action?: StringWithAggregatesFilter<"CommunityOperation"> | string
    createdAt?: DateTimeWithAggregatesFilter<"CommunityOperation"> | Date | string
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

  export type CommunityCreateInput = {
    id?: string
    slug: string
    name: string
    description?: string
    ownerId: string
    topics?: CommunityCreatetopicsInput | string[]
    rules?: CommunityCreaterulesInput | string[]
    createdAt?: Date | string
    members?: CommunityMemberCreateNestedManyWithoutCommunityInput
    queueItems?: ModerationItemCreateNestedManyWithoutCommunityInput
  }

  export type CommunityUncheckedCreateInput = {
    id?: string
    slug: string
    name: string
    description?: string
    ownerId: string
    topics?: CommunityCreatetopicsInput | string[]
    rules?: CommunityCreaterulesInput | string[]
    createdAt?: Date | string
    members?: CommunityMemberUncheckedCreateNestedManyWithoutCommunityInput
    queueItems?: ModerationItemUncheckedCreateNestedManyWithoutCommunityInput
  }

  export type CommunityUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: StringFieldUpdateOperationsInput | string
    ownerId?: StringFieldUpdateOperationsInput | string
    topics?: CommunityUpdatetopicsInput | string[]
    rules?: CommunityUpdaterulesInput | string[]
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    members?: CommunityMemberUpdateManyWithoutCommunityNestedInput
    queueItems?: ModerationItemUpdateManyWithoutCommunityNestedInput
  }

  export type CommunityUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: StringFieldUpdateOperationsInput | string
    ownerId?: StringFieldUpdateOperationsInput | string
    topics?: CommunityUpdatetopicsInput | string[]
    rules?: CommunityUpdaterulesInput | string[]
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    members?: CommunityMemberUncheckedUpdateManyWithoutCommunityNestedInput
    queueItems?: ModerationItemUncheckedUpdateManyWithoutCommunityNestedInput
  }

  export type CommunityCreateManyInput = {
    id?: string
    slug: string
    name: string
    description?: string
    ownerId: string
    topics?: CommunityCreatetopicsInput | string[]
    rules?: CommunityCreaterulesInput | string[]
    createdAt?: Date | string
  }

  export type CommunityUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: StringFieldUpdateOperationsInput | string
    ownerId?: StringFieldUpdateOperationsInput | string
    topics?: CommunityUpdatetopicsInput | string[]
    rules?: CommunityUpdaterulesInput | string[]
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CommunityUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: StringFieldUpdateOperationsInput | string
    ownerId?: StringFieldUpdateOperationsInput | string
    topics?: CommunityUpdatetopicsInput | string[]
    rules?: CommunityUpdaterulesInput | string[]
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CommunityMemberCreateInput = {
    userId: string
    role?: string
    joinedAt?: Date | string
    community: CommunityCreateNestedOneWithoutMembersInput
  }

  export type CommunityMemberUncheckedCreateInput = {
    communityId: string
    userId: string
    role?: string
    joinedAt?: Date | string
  }

  export type CommunityMemberUpdateInput = {
    userId?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    community?: CommunityUpdateOneRequiredWithoutMembersNestedInput
  }

  export type CommunityMemberUncheckedUpdateInput = {
    communityId?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CommunityMemberCreateManyInput = {
    communityId: string
    userId: string
    role?: string
    joinedAt?: Date | string
  }

  export type CommunityMemberUpdateManyMutationInput = {
    userId?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CommunityMemberUncheckedUpdateManyInput = {
    communityId?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ModerationItemCreateInput = {
    id?: string
    reporterId: string
    targetType: string
    targetId: string
    reason: string
    status?: string
    resolvedBy?: string | null
    note?: string | null
    createdAt?: Date | string
    resolvedAt?: Date | string | null
    community: CommunityCreateNestedOneWithoutQueueItemsInput
  }

  export type ModerationItemUncheckedCreateInput = {
    id?: string
    communityId: string
    reporterId: string
    targetType: string
    targetId: string
    reason: string
    status?: string
    resolvedBy?: string | null
    note?: string | null
    createdAt?: Date | string
    resolvedAt?: Date | string | null
  }

  export type ModerationItemUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    reporterId?: StringFieldUpdateOperationsInput | string
    targetType?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    reason?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    resolvedBy?: NullableStringFieldUpdateOperationsInput | string | null
    note?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    resolvedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    community?: CommunityUpdateOneRequiredWithoutQueueItemsNestedInput
  }

  export type ModerationItemUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    communityId?: StringFieldUpdateOperationsInput | string
    reporterId?: StringFieldUpdateOperationsInput | string
    targetType?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    reason?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    resolvedBy?: NullableStringFieldUpdateOperationsInput | string | null
    note?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    resolvedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type ModerationItemCreateManyInput = {
    id?: string
    communityId: string
    reporterId: string
    targetType: string
    targetId: string
    reason: string
    status?: string
    resolvedBy?: string | null
    note?: string | null
    createdAt?: Date | string
    resolvedAt?: Date | string | null
  }

  export type ModerationItemUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    reporterId?: StringFieldUpdateOperationsInput | string
    targetType?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    reason?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    resolvedBy?: NullableStringFieldUpdateOperationsInput | string | null
    note?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    resolvedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type ModerationItemUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    communityId?: StringFieldUpdateOperationsInput | string
    reporterId?: StringFieldUpdateOperationsInput | string
    targetType?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    reason?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    resolvedBy?: NullableStringFieldUpdateOperationsInput | string | null
    note?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    resolvedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type CreatorPageCreateInput = {
    id?: string
    slug: string
    title: string
    category: string
    ownerId: string
    viewsCount?: number
    followsCount?: number
    clicksCount?: number
    createdAt?: Date | string
  }

  export type CreatorPageUncheckedCreateInput = {
    id?: string
    slug: string
    title: string
    category: string
    ownerId: string
    viewsCount?: number
    followsCount?: number
    clicksCount?: number
    createdAt?: Date | string
  }

  export type CreatorPageUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    category?: StringFieldUpdateOperationsInput | string
    ownerId?: StringFieldUpdateOperationsInput | string
    viewsCount?: IntFieldUpdateOperationsInput | number
    followsCount?: IntFieldUpdateOperationsInput | number
    clicksCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorPageUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    category?: StringFieldUpdateOperationsInput | string
    ownerId?: StringFieldUpdateOperationsInput | string
    viewsCount?: IntFieldUpdateOperationsInput | number
    followsCount?: IntFieldUpdateOperationsInput | number
    clicksCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorPageCreateManyInput = {
    id?: string
    slug: string
    title: string
    category: string
    ownerId: string
    viewsCount?: number
    followsCount?: number
    clicksCount?: number
    createdAt?: Date | string
  }

  export type CreatorPageUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    category?: StringFieldUpdateOperationsInput | string
    ownerId?: StringFieldUpdateOperationsInput | string
    viewsCount?: IntFieldUpdateOperationsInput | number
    followsCount?: IntFieldUpdateOperationsInput | number
    clicksCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CreatorPageUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    category?: StringFieldUpdateOperationsInput | string
    ownerId?: StringFieldUpdateOperationsInput | string
    viewsCount?: IntFieldUpdateOperationsInput | number
    followsCount?: IntFieldUpdateOperationsInput | number
    clicksCount?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CommunityEventCreateInput = {
    id?: string
    communityId?: string | null
    hostId: string
    title: string
    startsAt: Date | string
    timezone: string
    location: string
    createdAt?: Date | string
    rsvps?: EventRsvpCreateNestedManyWithoutEventInput
  }

  export type CommunityEventUncheckedCreateInput = {
    id?: string
    communityId?: string | null
    hostId: string
    title: string
    startsAt: Date | string
    timezone: string
    location: string
    createdAt?: Date | string
    rsvps?: EventRsvpUncheckedCreateNestedManyWithoutEventInput
  }

  export type CommunityEventUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    communityId?: NullableStringFieldUpdateOperationsInput | string | null
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    startsAt?: DateTimeFieldUpdateOperationsInput | Date | string
    timezone?: StringFieldUpdateOperationsInput | string
    location?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    rsvps?: EventRsvpUpdateManyWithoutEventNestedInput
  }

  export type CommunityEventUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    communityId?: NullableStringFieldUpdateOperationsInput | string | null
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    startsAt?: DateTimeFieldUpdateOperationsInput | Date | string
    timezone?: StringFieldUpdateOperationsInput | string
    location?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    rsvps?: EventRsvpUncheckedUpdateManyWithoutEventNestedInput
  }

  export type CommunityEventCreateManyInput = {
    id?: string
    communityId?: string | null
    hostId: string
    title: string
    startsAt: Date | string
    timezone: string
    location: string
    createdAt?: Date | string
  }

  export type CommunityEventUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    communityId?: NullableStringFieldUpdateOperationsInput | string | null
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    startsAt?: DateTimeFieldUpdateOperationsInput | Date | string
    timezone?: StringFieldUpdateOperationsInput | string
    location?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CommunityEventUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    communityId?: NullableStringFieldUpdateOperationsInput | string | null
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    startsAt?: DateTimeFieldUpdateOperationsInput | Date | string
    timezone?: StringFieldUpdateOperationsInput | string
    location?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EventRsvpCreateInput = {
    userId: string
    status: string
    updatedAt?: Date | string
    event: CommunityEventCreateNestedOneWithoutRsvpsInput
  }

  export type EventRsvpUncheckedCreateInput = {
    eventId: string
    userId: string
    status: string
    updatedAt?: Date | string
  }

  export type EventRsvpUpdateInput = {
    userId?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    event?: CommunityEventUpdateOneRequiredWithoutRsvpsNestedInput
  }

  export type EventRsvpUncheckedUpdateInput = {
    eventId?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EventRsvpCreateManyInput = {
    eventId: string
    userId: string
    status: string
    updatedAt?: Date | string
  }

  export type EventRsvpUpdateManyMutationInput = {
    userId?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EventRsvpUncheckedUpdateManyInput = {
    eventId?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MarketplaceListingCreateInput = {
    id?: string
    sellerId: string
    title: string
    priceCents: number
    currency: string
    location: string
    status?: string
    createdAt?: Date | string
  }

  export type MarketplaceListingUncheckedCreateInput = {
    id?: string
    sellerId: string
    title: string
    priceCents: number
    currency: string
    location: string
    status?: string
    createdAt?: Date | string
  }

  export type MarketplaceListingUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    sellerId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    priceCents?: IntFieldUpdateOperationsInput | number
    currency?: StringFieldUpdateOperationsInput | string
    location?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MarketplaceListingUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    sellerId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    priceCents?: IntFieldUpdateOperationsInput | number
    currency?: StringFieldUpdateOperationsInput | string
    location?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MarketplaceListingCreateManyInput = {
    id?: string
    sellerId: string
    title: string
    priceCents: number
    currency: string
    location: string
    status?: string
    createdAt?: Date | string
  }

  export type MarketplaceListingUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    sellerId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    priceCents?: IntFieldUpdateOperationsInput | number
    currency?: StringFieldUpdateOperationsInput | string
    location?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MarketplaceListingUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    sellerId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    priceCents?: IntFieldUpdateOperationsInput | number
    currency?: StringFieldUpdateOperationsInput | string
    location?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CommunityOperationCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    resourceId: string
    action: string
    createdAt?: Date | string
  }

  export type CommunityOperationUncheckedCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    resourceId: string
    action: string
    createdAt?: Date | string
  }

  export type CommunityOperationUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    resourceId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CommunityOperationUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    resourceId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CommunityOperationCreateManyInput = {
    id?: string
    userId: string
    idempotencyKey: string
    resourceId: string
    action: string
    createdAt?: Date | string
  }

  export type CommunityOperationUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    resourceId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CommunityOperationUncheckedUpdateManyInput = {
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

  export type CommunityMemberListRelationFilter = {
    every?: CommunityMemberWhereInput
    some?: CommunityMemberWhereInput
    none?: CommunityMemberWhereInput
  }

  export type ModerationItemListRelationFilter = {
    every?: ModerationItemWhereInput
    some?: ModerationItemWhereInput
    none?: ModerationItemWhereInput
  }

  export type CommunityMemberOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type ModerationItemOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type CommunityCountOrderByAggregateInput = {
    id?: SortOrder
    slug?: SortOrder
    name?: SortOrder
    description?: SortOrder
    ownerId?: SortOrder
    topics?: SortOrder
    rules?: SortOrder
    createdAt?: SortOrder
  }

  export type CommunityMaxOrderByAggregateInput = {
    id?: SortOrder
    slug?: SortOrder
    name?: SortOrder
    description?: SortOrder
    ownerId?: SortOrder
    createdAt?: SortOrder
  }

  export type CommunityMinOrderByAggregateInput = {
    id?: SortOrder
    slug?: SortOrder
    name?: SortOrder
    description?: SortOrder
    ownerId?: SortOrder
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

  export type CommunityScalarRelationFilter = {
    is?: CommunityWhereInput
    isNot?: CommunityWhereInput
  }

  export type CommunityMemberCommunityIdUserIdCompoundUniqueInput = {
    communityId: string
    userId: string
  }

  export type CommunityMemberCountOrderByAggregateInput = {
    communityId?: SortOrder
    userId?: SortOrder
    role?: SortOrder
    joinedAt?: SortOrder
  }

  export type CommunityMemberMaxOrderByAggregateInput = {
    communityId?: SortOrder
    userId?: SortOrder
    role?: SortOrder
    joinedAt?: SortOrder
  }

  export type CommunityMemberMinOrderByAggregateInput = {
    communityId?: SortOrder
    userId?: SortOrder
    role?: SortOrder
    joinedAt?: SortOrder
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

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type ModerationItemCountOrderByAggregateInput = {
    id?: SortOrder
    communityId?: SortOrder
    reporterId?: SortOrder
    targetType?: SortOrder
    targetId?: SortOrder
    reason?: SortOrder
    status?: SortOrder
    resolvedBy?: SortOrder
    note?: SortOrder
    createdAt?: SortOrder
    resolvedAt?: SortOrder
  }

  export type ModerationItemMaxOrderByAggregateInput = {
    id?: SortOrder
    communityId?: SortOrder
    reporterId?: SortOrder
    targetType?: SortOrder
    targetId?: SortOrder
    reason?: SortOrder
    status?: SortOrder
    resolvedBy?: SortOrder
    note?: SortOrder
    createdAt?: SortOrder
    resolvedAt?: SortOrder
  }

  export type ModerationItemMinOrderByAggregateInput = {
    id?: SortOrder
    communityId?: SortOrder
    reporterId?: SortOrder
    targetType?: SortOrder
    targetId?: SortOrder
    reason?: SortOrder
    status?: SortOrder
    resolvedBy?: SortOrder
    note?: SortOrder
    createdAt?: SortOrder
    resolvedAt?: SortOrder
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

  export type CreatorPageCountOrderByAggregateInput = {
    id?: SortOrder
    slug?: SortOrder
    title?: SortOrder
    category?: SortOrder
    ownerId?: SortOrder
    viewsCount?: SortOrder
    followsCount?: SortOrder
    clicksCount?: SortOrder
    createdAt?: SortOrder
  }

  export type CreatorPageAvgOrderByAggregateInput = {
    viewsCount?: SortOrder
    followsCount?: SortOrder
    clicksCount?: SortOrder
  }

  export type CreatorPageMaxOrderByAggregateInput = {
    id?: SortOrder
    slug?: SortOrder
    title?: SortOrder
    category?: SortOrder
    ownerId?: SortOrder
    viewsCount?: SortOrder
    followsCount?: SortOrder
    clicksCount?: SortOrder
    createdAt?: SortOrder
  }

  export type CreatorPageMinOrderByAggregateInput = {
    id?: SortOrder
    slug?: SortOrder
    title?: SortOrder
    category?: SortOrder
    ownerId?: SortOrder
    viewsCount?: SortOrder
    followsCount?: SortOrder
    clicksCount?: SortOrder
    createdAt?: SortOrder
  }

  export type CreatorPageSumOrderByAggregateInput = {
    viewsCount?: SortOrder
    followsCount?: SortOrder
    clicksCount?: SortOrder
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

  export type EventRsvpListRelationFilter = {
    every?: EventRsvpWhereInput
    some?: EventRsvpWhereInput
    none?: EventRsvpWhereInput
  }

  export type EventRsvpOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type CommunityEventCountOrderByAggregateInput = {
    id?: SortOrder
    communityId?: SortOrder
    hostId?: SortOrder
    title?: SortOrder
    startsAt?: SortOrder
    timezone?: SortOrder
    location?: SortOrder
    createdAt?: SortOrder
  }

  export type CommunityEventMaxOrderByAggregateInput = {
    id?: SortOrder
    communityId?: SortOrder
    hostId?: SortOrder
    title?: SortOrder
    startsAt?: SortOrder
    timezone?: SortOrder
    location?: SortOrder
    createdAt?: SortOrder
  }

  export type CommunityEventMinOrderByAggregateInput = {
    id?: SortOrder
    communityId?: SortOrder
    hostId?: SortOrder
    title?: SortOrder
    startsAt?: SortOrder
    timezone?: SortOrder
    location?: SortOrder
    createdAt?: SortOrder
  }

  export type CommunityEventScalarRelationFilter = {
    is?: CommunityEventWhereInput
    isNot?: CommunityEventWhereInput
  }

  export type EventRsvpEventIdUserIdCompoundUniqueInput = {
    eventId: string
    userId: string
  }

  export type EventRsvpCountOrderByAggregateInput = {
    eventId?: SortOrder
    userId?: SortOrder
    status?: SortOrder
    updatedAt?: SortOrder
  }

  export type EventRsvpMaxOrderByAggregateInput = {
    eventId?: SortOrder
    userId?: SortOrder
    status?: SortOrder
    updatedAt?: SortOrder
  }

  export type EventRsvpMinOrderByAggregateInput = {
    eventId?: SortOrder
    userId?: SortOrder
    status?: SortOrder
    updatedAt?: SortOrder
  }

  export type MarketplaceListingCountOrderByAggregateInput = {
    id?: SortOrder
    sellerId?: SortOrder
    title?: SortOrder
    priceCents?: SortOrder
    currency?: SortOrder
    location?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
  }

  export type MarketplaceListingAvgOrderByAggregateInput = {
    priceCents?: SortOrder
  }

  export type MarketplaceListingMaxOrderByAggregateInput = {
    id?: SortOrder
    sellerId?: SortOrder
    title?: SortOrder
    priceCents?: SortOrder
    currency?: SortOrder
    location?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
  }

  export type MarketplaceListingMinOrderByAggregateInput = {
    id?: SortOrder
    sellerId?: SortOrder
    title?: SortOrder
    priceCents?: SortOrder
    currency?: SortOrder
    location?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
  }

  export type MarketplaceListingSumOrderByAggregateInput = {
    priceCents?: SortOrder
  }

  export type CommunityOperationUserIdIdempotencyKeyCompoundUniqueInput = {
    userId: string
    idempotencyKey: string
  }

  export type CommunityOperationCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    resourceId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type CommunityOperationMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    resourceId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type CommunityOperationMinOrderByAggregateInput = {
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

  export type CommunityCreatetopicsInput = {
    set: string[]
  }

  export type CommunityCreaterulesInput = {
    set: string[]
  }

  export type CommunityMemberCreateNestedManyWithoutCommunityInput = {
    create?: XOR<CommunityMemberCreateWithoutCommunityInput, CommunityMemberUncheckedCreateWithoutCommunityInput> | CommunityMemberCreateWithoutCommunityInput[] | CommunityMemberUncheckedCreateWithoutCommunityInput[]
    connectOrCreate?: CommunityMemberCreateOrConnectWithoutCommunityInput | CommunityMemberCreateOrConnectWithoutCommunityInput[]
    createMany?: CommunityMemberCreateManyCommunityInputEnvelope
    connect?: CommunityMemberWhereUniqueInput | CommunityMemberWhereUniqueInput[]
  }

  export type ModerationItemCreateNestedManyWithoutCommunityInput = {
    create?: XOR<ModerationItemCreateWithoutCommunityInput, ModerationItemUncheckedCreateWithoutCommunityInput> | ModerationItemCreateWithoutCommunityInput[] | ModerationItemUncheckedCreateWithoutCommunityInput[]
    connectOrCreate?: ModerationItemCreateOrConnectWithoutCommunityInput | ModerationItemCreateOrConnectWithoutCommunityInput[]
    createMany?: ModerationItemCreateManyCommunityInputEnvelope
    connect?: ModerationItemWhereUniqueInput | ModerationItemWhereUniqueInput[]
  }

  export type CommunityMemberUncheckedCreateNestedManyWithoutCommunityInput = {
    create?: XOR<CommunityMemberCreateWithoutCommunityInput, CommunityMemberUncheckedCreateWithoutCommunityInput> | CommunityMemberCreateWithoutCommunityInput[] | CommunityMemberUncheckedCreateWithoutCommunityInput[]
    connectOrCreate?: CommunityMemberCreateOrConnectWithoutCommunityInput | CommunityMemberCreateOrConnectWithoutCommunityInput[]
    createMany?: CommunityMemberCreateManyCommunityInputEnvelope
    connect?: CommunityMemberWhereUniqueInput | CommunityMemberWhereUniqueInput[]
  }

  export type ModerationItemUncheckedCreateNestedManyWithoutCommunityInput = {
    create?: XOR<ModerationItemCreateWithoutCommunityInput, ModerationItemUncheckedCreateWithoutCommunityInput> | ModerationItemCreateWithoutCommunityInput[] | ModerationItemUncheckedCreateWithoutCommunityInput[]
    connectOrCreate?: ModerationItemCreateOrConnectWithoutCommunityInput | ModerationItemCreateOrConnectWithoutCommunityInput[]
    createMany?: ModerationItemCreateManyCommunityInputEnvelope
    connect?: ModerationItemWhereUniqueInput | ModerationItemWhereUniqueInput[]
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type CommunityUpdatetopicsInput = {
    set?: string[]
    push?: string | string[]
  }

  export type CommunityUpdaterulesInput = {
    set?: string[]
    push?: string | string[]
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type CommunityMemberUpdateManyWithoutCommunityNestedInput = {
    create?: XOR<CommunityMemberCreateWithoutCommunityInput, CommunityMemberUncheckedCreateWithoutCommunityInput> | CommunityMemberCreateWithoutCommunityInput[] | CommunityMemberUncheckedCreateWithoutCommunityInput[]
    connectOrCreate?: CommunityMemberCreateOrConnectWithoutCommunityInput | CommunityMemberCreateOrConnectWithoutCommunityInput[]
    upsert?: CommunityMemberUpsertWithWhereUniqueWithoutCommunityInput | CommunityMemberUpsertWithWhereUniqueWithoutCommunityInput[]
    createMany?: CommunityMemberCreateManyCommunityInputEnvelope
    set?: CommunityMemberWhereUniqueInput | CommunityMemberWhereUniqueInput[]
    disconnect?: CommunityMemberWhereUniqueInput | CommunityMemberWhereUniqueInput[]
    delete?: CommunityMemberWhereUniqueInput | CommunityMemberWhereUniqueInput[]
    connect?: CommunityMemberWhereUniqueInput | CommunityMemberWhereUniqueInput[]
    update?: CommunityMemberUpdateWithWhereUniqueWithoutCommunityInput | CommunityMemberUpdateWithWhereUniqueWithoutCommunityInput[]
    updateMany?: CommunityMemberUpdateManyWithWhereWithoutCommunityInput | CommunityMemberUpdateManyWithWhereWithoutCommunityInput[]
    deleteMany?: CommunityMemberScalarWhereInput | CommunityMemberScalarWhereInput[]
  }

  export type ModerationItemUpdateManyWithoutCommunityNestedInput = {
    create?: XOR<ModerationItemCreateWithoutCommunityInput, ModerationItemUncheckedCreateWithoutCommunityInput> | ModerationItemCreateWithoutCommunityInput[] | ModerationItemUncheckedCreateWithoutCommunityInput[]
    connectOrCreate?: ModerationItemCreateOrConnectWithoutCommunityInput | ModerationItemCreateOrConnectWithoutCommunityInput[]
    upsert?: ModerationItemUpsertWithWhereUniqueWithoutCommunityInput | ModerationItemUpsertWithWhereUniqueWithoutCommunityInput[]
    createMany?: ModerationItemCreateManyCommunityInputEnvelope
    set?: ModerationItemWhereUniqueInput | ModerationItemWhereUniqueInput[]
    disconnect?: ModerationItemWhereUniqueInput | ModerationItemWhereUniqueInput[]
    delete?: ModerationItemWhereUniqueInput | ModerationItemWhereUniqueInput[]
    connect?: ModerationItemWhereUniqueInput | ModerationItemWhereUniqueInput[]
    update?: ModerationItemUpdateWithWhereUniqueWithoutCommunityInput | ModerationItemUpdateWithWhereUniqueWithoutCommunityInput[]
    updateMany?: ModerationItemUpdateManyWithWhereWithoutCommunityInput | ModerationItemUpdateManyWithWhereWithoutCommunityInput[]
    deleteMany?: ModerationItemScalarWhereInput | ModerationItemScalarWhereInput[]
  }

  export type CommunityMemberUncheckedUpdateManyWithoutCommunityNestedInput = {
    create?: XOR<CommunityMemberCreateWithoutCommunityInput, CommunityMemberUncheckedCreateWithoutCommunityInput> | CommunityMemberCreateWithoutCommunityInput[] | CommunityMemberUncheckedCreateWithoutCommunityInput[]
    connectOrCreate?: CommunityMemberCreateOrConnectWithoutCommunityInput | CommunityMemberCreateOrConnectWithoutCommunityInput[]
    upsert?: CommunityMemberUpsertWithWhereUniqueWithoutCommunityInput | CommunityMemberUpsertWithWhereUniqueWithoutCommunityInput[]
    createMany?: CommunityMemberCreateManyCommunityInputEnvelope
    set?: CommunityMemberWhereUniqueInput | CommunityMemberWhereUniqueInput[]
    disconnect?: CommunityMemberWhereUniqueInput | CommunityMemberWhereUniqueInput[]
    delete?: CommunityMemberWhereUniqueInput | CommunityMemberWhereUniqueInput[]
    connect?: CommunityMemberWhereUniqueInput | CommunityMemberWhereUniqueInput[]
    update?: CommunityMemberUpdateWithWhereUniqueWithoutCommunityInput | CommunityMemberUpdateWithWhereUniqueWithoutCommunityInput[]
    updateMany?: CommunityMemberUpdateManyWithWhereWithoutCommunityInput | CommunityMemberUpdateManyWithWhereWithoutCommunityInput[]
    deleteMany?: CommunityMemberScalarWhereInput | CommunityMemberScalarWhereInput[]
  }

  export type ModerationItemUncheckedUpdateManyWithoutCommunityNestedInput = {
    create?: XOR<ModerationItemCreateWithoutCommunityInput, ModerationItemUncheckedCreateWithoutCommunityInput> | ModerationItemCreateWithoutCommunityInput[] | ModerationItemUncheckedCreateWithoutCommunityInput[]
    connectOrCreate?: ModerationItemCreateOrConnectWithoutCommunityInput | ModerationItemCreateOrConnectWithoutCommunityInput[]
    upsert?: ModerationItemUpsertWithWhereUniqueWithoutCommunityInput | ModerationItemUpsertWithWhereUniqueWithoutCommunityInput[]
    createMany?: ModerationItemCreateManyCommunityInputEnvelope
    set?: ModerationItemWhereUniqueInput | ModerationItemWhereUniqueInput[]
    disconnect?: ModerationItemWhereUniqueInput | ModerationItemWhereUniqueInput[]
    delete?: ModerationItemWhereUniqueInput | ModerationItemWhereUniqueInput[]
    connect?: ModerationItemWhereUniqueInput | ModerationItemWhereUniqueInput[]
    update?: ModerationItemUpdateWithWhereUniqueWithoutCommunityInput | ModerationItemUpdateWithWhereUniqueWithoutCommunityInput[]
    updateMany?: ModerationItemUpdateManyWithWhereWithoutCommunityInput | ModerationItemUpdateManyWithWhereWithoutCommunityInput[]
    deleteMany?: ModerationItemScalarWhereInput | ModerationItemScalarWhereInput[]
  }

  export type CommunityCreateNestedOneWithoutMembersInput = {
    create?: XOR<CommunityCreateWithoutMembersInput, CommunityUncheckedCreateWithoutMembersInput>
    connectOrCreate?: CommunityCreateOrConnectWithoutMembersInput
    connect?: CommunityWhereUniqueInput
  }

  export type CommunityUpdateOneRequiredWithoutMembersNestedInput = {
    create?: XOR<CommunityCreateWithoutMembersInput, CommunityUncheckedCreateWithoutMembersInput>
    connectOrCreate?: CommunityCreateOrConnectWithoutMembersInput
    upsert?: CommunityUpsertWithoutMembersInput
    connect?: CommunityWhereUniqueInput
    update?: XOR<XOR<CommunityUpdateToOneWithWhereWithoutMembersInput, CommunityUpdateWithoutMembersInput>, CommunityUncheckedUpdateWithoutMembersInput>
  }

  export type CommunityCreateNestedOneWithoutQueueItemsInput = {
    create?: XOR<CommunityCreateWithoutQueueItemsInput, CommunityUncheckedCreateWithoutQueueItemsInput>
    connectOrCreate?: CommunityCreateOrConnectWithoutQueueItemsInput
    connect?: CommunityWhereUniqueInput
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type CommunityUpdateOneRequiredWithoutQueueItemsNestedInput = {
    create?: XOR<CommunityCreateWithoutQueueItemsInput, CommunityUncheckedCreateWithoutQueueItemsInput>
    connectOrCreate?: CommunityCreateOrConnectWithoutQueueItemsInput
    upsert?: CommunityUpsertWithoutQueueItemsInput
    connect?: CommunityWhereUniqueInput
    update?: XOR<XOR<CommunityUpdateToOneWithWhereWithoutQueueItemsInput, CommunityUpdateWithoutQueueItemsInput>, CommunityUncheckedUpdateWithoutQueueItemsInput>
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type EventRsvpCreateNestedManyWithoutEventInput = {
    create?: XOR<EventRsvpCreateWithoutEventInput, EventRsvpUncheckedCreateWithoutEventInput> | EventRsvpCreateWithoutEventInput[] | EventRsvpUncheckedCreateWithoutEventInput[]
    connectOrCreate?: EventRsvpCreateOrConnectWithoutEventInput | EventRsvpCreateOrConnectWithoutEventInput[]
    createMany?: EventRsvpCreateManyEventInputEnvelope
    connect?: EventRsvpWhereUniqueInput | EventRsvpWhereUniqueInput[]
  }

  export type EventRsvpUncheckedCreateNestedManyWithoutEventInput = {
    create?: XOR<EventRsvpCreateWithoutEventInput, EventRsvpUncheckedCreateWithoutEventInput> | EventRsvpCreateWithoutEventInput[] | EventRsvpUncheckedCreateWithoutEventInput[]
    connectOrCreate?: EventRsvpCreateOrConnectWithoutEventInput | EventRsvpCreateOrConnectWithoutEventInput[]
    createMany?: EventRsvpCreateManyEventInputEnvelope
    connect?: EventRsvpWhereUniqueInput | EventRsvpWhereUniqueInput[]
  }

  export type EventRsvpUpdateManyWithoutEventNestedInput = {
    create?: XOR<EventRsvpCreateWithoutEventInput, EventRsvpUncheckedCreateWithoutEventInput> | EventRsvpCreateWithoutEventInput[] | EventRsvpUncheckedCreateWithoutEventInput[]
    connectOrCreate?: EventRsvpCreateOrConnectWithoutEventInput | EventRsvpCreateOrConnectWithoutEventInput[]
    upsert?: EventRsvpUpsertWithWhereUniqueWithoutEventInput | EventRsvpUpsertWithWhereUniqueWithoutEventInput[]
    createMany?: EventRsvpCreateManyEventInputEnvelope
    set?: EventRsvpWhereUniqueInput | EventRsvpWhereUniqueInput[]
    disconnect?: EventRsvpWhereUniqueInput | EventRsvpWhereUniqueInput[]
    delete?: EventRsvpWhereUniqueInput | EventRsvpWhereUniqueInput[]
    connect?: EventRsvpWhereUniqueInput | EventRsvpWhereUniqueInput[]
    update?: EventRsvpUpdateWithWhereUniqueWithoutEventInput | EventRsvpUpdateWithWhereUniqueWithoutEventInput[]
    updateMany?: EventRsvpUpdateManyWithWhereWithoutEventInput | EventRsvpUpdateManyWithWhereWithoutEventInput[]
    deleteMany?: EventRsvpScalarWhereInput | EventRsvpScalarWhereInput[]
  }

  export type EventRsvpUncheckedUpdateManyWithoutEventNestedInput = {
    create?: XOR<EventRsvpCreateWithoutEventInput, EventRsvpUncheckedCreateWithoutEventInput> | EventRsvpCreateWithoutEventInput[] | EventRsvpUncheckedCreateWithoutEventInput[]
    connectOrCreate?: EventRsvpCreateOrConnectWithoutEventInput | EventRsvpCreateOrConnectWithoutEventInput[]
    upsert?: EventRsvpUpsertWithWhereUniqueWithoutEventInput | EventRsvpUpsertWithWhereUniqueWithoutEventInput[]
    createMany?: EventRsvpCreateManyEventInputEnvelope
    set?: EventRsvpWhereUniqueInput | EventRsvpWhereUniqueInput[]
    disconnect?: EventRsvpWhereUniqueInput | EventRsvpWhereUniqueInput[]
    delete?: EventRsvpWhereUniqueInput | EventRsvpWhereUniqueInput[]
    connect?: EventRsvpWhereUniqueInput | EventRsvpWhereUniqueInput[]
    update?: EventRsvpUpdateWithWhereUniqueWithoutEventInput | EventRsvpUpdateWithWhereUniqueWithoutEventInput[]
    updateMany?: EventRsvpUpdateManyWithWhereWithoutEventInput | EventRsvpUpdateManyWithWhereWithoutEventInput[]
    deleteMany?: EventRsvpScalarWhereInput | EventRsvpScalarWhereInput[]
  }

  export type CommunityEventCreateNestedOneWithoutRsvpsInput = {
    create?: XOR<CommunityEventCreateWithoutRsvpsInput, CommunityEventUncheckedCreateWithoutRsvpsInput>
    connectOrCreate?: CommunityEventCreateOrConnectWithoutRsvpsInput
    connect?: CommunityEventWhereUniqueInput
  }

  export type CommunityEventUpdateOneRequiredWithoutRsvpsNestedInput = {
    create?: XOR<CommunityEventCreateWithoutRsvpsInput, CommunityEventUncheckedCreateWithoutRsvpsInput>
    connectOrCreate?: CommunityEventCreateOrConnectWithoutRsvpsInput
    upsert?: CommunityEventUpsertWithoutRsvpsInput
    connect?: CommunityEventWhereUniqueInput
    update?: XOR<XOR<CommunityEventUpdateToOneWithWhereWithoutRsvpsInput, CommunityEventUpdateWithoutRsvpsInput>, CommunityEventUncheckedUpdateWithoutRsvpsInput>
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

  export type CommunityMemberCreateWithoutCommunityInput = {
    userId: string
    role?: string
    joinedAt?: Date | string
  }

  export type CommunityMemberUncheckedCreateWithoutCommunityInput = {
    userId: string
    role?: string
    joinedAt?: Date | string
  }

  export type CommunityMemberCreateOrConnectWithoutCommunityInput = {
    where: CommunityMemberWhereUniqueInput
    create: XOR<CommunityMemberCreateWithoutCommunityInput, CommunityMemberUncheckedCreateWithoutCommunityInput>
  }

  export type CommunityMemberCreateManyCommunityInputEnvelope = {
    data: CommunityMemberCreateManyCommunityInput | CommunityMemberCreateManyCommunityInput[]
    skipDuplicates?: boolean
  }

  export type ModerationItemCreateWithoutCommunityInput = {
    id?: string
    reporterId: string
    targetType: string
    targetId: string
    reason: string
    status?: string
    resolvedBy?: string | null
    note?: string | null
    createdAt?: Date | string
    resolvedAt?: Date | string | null
  }

  export type ModerationItemUncheckedCreateWithoutCommunityInput = {
    id?: string
    reporterId: string
    targetType: string
    targetId: string
    reason: string
    status?: string
    resolvedBy?: string | null
    note?: string | null
    createdAt?: Date | string
    resolvedAt?: Date | string | null
  }

  export type ModerationItemCreateOrConnectWithoutCommunityInput = {
    where: ModerationItemWhereUniqueInput
    create: XOR<ModerationItemCreateWithoutCommunityInput, ModerationItemUncheckedCreateWithoutCommunityInput>
  }

  export type ModerationItemCreateManyCommunityInputEnvelope = {
    data: ModerationItemCreateManyCommunityInput | ModerationItemCreateManyCommunityInput[]
    skipDuplicates?: boolean
  }

  export type CommunityMemberUpsertWithWhereUniqueWithoutCommunityInput = {
    where: CommunityMemberWhereUniqueInput
    update: XOR<CommunityMemberUpdateWithoutCommunityInput, CommunityMemberUncheckedUpdateWithoutCommunityInput>
    create: XOR<CommunityMemberCreateWithoutCommunityInput, CommunityMemberUncheckedCreateWithoutCommunityInput>
  }

  export type CommunityMemberUpdateWithWhereUniqueWithoutCommunityInput = {
    where: CommunityMemberWhereUniqueInput
    data: XOR<CommunityMemberUpdateWithoutCommunityInput, CommunityMemberUncheckedUpdateWithoutCommunityInput>
  }

  export type CommunityMemberUpdateManyWithWhereWithoutCommunityInput = {
    where: CommunityMemberScalarWhereInput
    data: XOR<CommunityMemberUpdateManyMutationInput, CommunityMemberUncheckedUpdateManyWithoutCommunityInput>
  }

  export type CommunityMemberScalarWhereInput = {
    AND?: CommunityMemberScalarWhereInput | CommunityMemberScalarWhereInput[]
    OR?: CommunityMemberScalarWhereInput[]
    NOT?: CommunityMemberScalarWhereInput | CommunityMemberScalarWhereInput[]
    communityId?: UuidFilter<"CommunityMember"> | string
    userId?: UuidFilter<"CommunityMember"> | string
    role?: StringFilter<"CommunityMember"> | string
    joinedAt?: DateTimeFilter<"CommunityMember"> | Date | string
  }

  export type ModerationItemUpsertWithWhereUniqueWithoutCommunityInput = {
    where: ModerationItemWhereUniqueInput
    update: XOR<ModerationItemUpdateWithoutCommunityInput, ModerationItemUncheckedUpdateWithoutCommunityInput>
    create: XOR<ModerationItemCreateWithoutCommunityInput, ModerationItemUncheckedCreateWithoutCommunityInput>
  }

  export type ModerationItemUpdateWithWhereUniqueWithoutCommunityInput = {
    where: ModerationItemWhereUniqueInput
    data: XOR<ModerationItemUpdateWithoutCommunityInput, ModerationItemUncheckedUpdateWithoutCommunityInput>
  }

  export type ModerationItemUpdateManyWithWhereWithoutCommunityInput = {
    where: ModerationItemScalarWhereInput
    data: XOR<ModerationItemUpdateManyMutationInput, ModerationItemUncheckedUpdateManyWithoutCommunityInput>
  }

  export type ModerationItemScalarWhereInput = {
    AND?: ModerationItemScalarWhereInput | ModerationItemScalarWhereInput[]
    OR?: ModerationItemScalarWhereInput[]
    NOT?: ModerationItemScalarWhereInput | ModerationItemScalarWhereInput[]
    id?: UuidFilter<"ModerationItem"> | string
    communityId?: UuidFilter<"ModerationItem"> | string
    reporterId?: UuidFilter<"ModerationItem"> | string
    targetType?: StringFilter<"ModerationItem"> | string
    targetId?: UuidFilter<"ModerationItem"> | string
    reason?: StringFilter<"ModerationItem"> | string
    status?: StringFilter<"ModerationItem"> | string
    resolvedBy?: UuidNullableFilter<"ModerationItem"> | string | null
    note?: StringNullableFilter<"ModerationItem"> | string | null
    createdAt?: DateTimeFilter<"ModerationItem"> | Date | string
    resolvedAt?: DateTimeNullableFilter<"ModerationItem"> | Date | string | null
  }

  export type CommunityCreateWithoutMembersInput = {
    id?: string
    slug: string
    name: string
    description?: string
    ownerId: string
    topics?: CommunityCreatetopicsInput | string[]
    rules?: CommunityCreaterulesInput | string[]
    createdAt?: Date | string
    queueItems?: ModerationItemCreateNestedManyWithoutCommunityInput
  }

  export type CommunityUncheckedCreateWithoutMembersInput = {
    id?: string
    slug: string
    name: string
    description?: string
    ownerId: string
    topics?: CommunityCreatetopicsInput | string[]
    rules?: CommunityCreaterulesInput | string[]
    createdAt?: Date | string
    queueItems?: ModerationItemUncheckedCreateNestedManyWithoutCommunityInput
  }

  export type CommunityCreateOrConnectWithoutMembersInput = {
    where: CommunityWhereUniqueInput
    create: XOR<CommunityCreateWithoutMembersInput, CommunityUncheckedCreateWithoutMembersInput>
  }

  export type CommunityUpsertWithoutMembersInput = {
    update: XOR<CommunityUpdateWithoutMembersInput, CommunityUncheckedUpdateWithoutMembersInput>
    create: XOR<CommunityCreateWithoutMembersInput, CommunityUncheckedCreateWithoutMembersInput>
    where?: CommunityWhereInput
  }

  export type CommunityUpdateToOneWithWhereWithoutMembersInput = {
    where?: CommunityWhereInput
    data: XOR<CommunityUpdateWithoutMembersInput, CommunityUncheckedUpdateWithoutMembersInput>
  }

  export type CommunityUpdateWithoutMembersInput = {
    id?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: StringFieldUpdateOperationsInput | string
    ownerId?: StringFieldUpdateOperationsInput | string
    topics?: CommunityUpdatetopicsInput | string[]
    rules?: CommunityUpdaterulesInput | string[]
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    queueItems?: ModerationItemUpdateManyWithoutCommunityNestedInput
  }

  export type CommunityUncheckedUpdateWithoutMembersInput = {
    id?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: StringFieldUpdateOperationsInput | string
    ownerId?: StringFieldUpdateOperationsInput | string
    topics?: CommunityUpdatetopicsInput | string[]
    rules?: CommunityUpdaterulesInput | string[]
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    queueItems?: ModerationItemUncheckedUpdateManyWithoutCommunityNestedInput
  }

  export type CommunityCreateWithoutQueueItemsInput = {
    id?: string
    slug: string
    name: string
    description?: string
    ownerId: string
    topics?: CommunityCreatetopicsInput | string[]
    rules?: CommunityCreaterulesInput | string[]
    createdAt?: Date | string
    members?: CommunityMemberCreateNestedManyWithoutCommunityInput
  }

  export type CommunityUncheckedCreateWithoutQueueItemsInput = {
    id?: string
    slug: string
    name: string
    description?: string
    ownerId: string
    topics?: CommunityCreatetopicsInput | string[]
    rules?: CommunityCreaterulesInput | string[]
    createdAt?: Date | string
    members?: CommunityMemberUncheckedCreateNestedManyWithoutCommunityInput
  }

  export type CommunityCreateOrConnectWithoutQueueItemsInput = {
    where: CommunityWhereUniqueInput
    create: XOR<CommunityCreateWithoutQueueItemsInput, CommunityUncheckedCreateWithoutQueueItemsInput>
  }

  export type CommunityUpsertWithoutQueueItemsInput = {
    update: XOR<CommunityUpdateWithoutQueueItemsInput, CommunityUncheckedUpdateWithoutQueueItemsInput>
    create: XOR<CommunityCreateWithoutQueueItemsInput, CommunityUncheckedCreateWithoutQueueItemsInput>
    where?: CommunityWhereInput
  }

  export type CommunityUpdateToOneWithWhereWithoutQueueItemsInput = {
    where?: CommunityWhereInput
    data: XOR<CommunityUpdateWithoutQueueItemsInput, CommunityUncheckedUpdateWithoutQueueItemsInput>
  }

  export type CommunityUpdateWithoutQueueItemsInput = {
    id?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: StringFieldUpdateOperationsInput | string
    ownerId?: StringFieldUpdateOperationsInput | string
    topics?: CommunityUpdatetopicsInput | string[]
    rules?: CommunityUpdaterulesInput | string[]
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    members?: CommunityMemberUpdateManyWithoutCommunityNestedInput
  }

  export type CommunityUncheckedUpdateWithoutQueueItemsInput = {
    id?: StringFieldUpdateOperationsInput | string
    slug?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    description?: StringFieldUpdateOperationsInput | string
    ownerId?: StringFieldUpdateOperationsInput | string
    topics?: CommunityUpdatetopicsInput | string[]
    rules?: CommunityUpdaterulesInput | string[]
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    members?: CommunityMemberUncheckedUpdateManyWithoutCommunityNestedInput
  }

  export type EventRsvpCreateWithoutEventInput = {
    userId: string
    status: string
    updatedAt?: Date | string
  }

  export type EventRsvpUncheckedCreateWithoutEventInput = {
    userId: string
    status: string
    updatedAt?: Date | string
  }

  export type EventRsvpCreateOrConnectWithoutEventInput = {
    where: EventRsvpWhereUniqueInput
    create: XOR<EventRsvpCreateWithoutEventInput, EventRsvpUncheckedCreateWithoutEventInput>
  }

  export type EventRsvpCreateManyEventInputEnvelope = {
    data: EventRsvpCreateManyEventInput | EventRsvpCreateManyEventInput[]
    skipDuplicates?: boolean
  }

  export type EventRsvpUpsertWithWhereUniqueWithoutEventInput = {
    where: EventRsvpWhereUniqueInput
    update: XOR<EventRsvpUpdateWithoutEventInput, EventRsvpUncheckedUpdateWithoutEventInput>
    create: XOR<EventRsvpCreateWithoutEventInput, EventRsvpUncheckedCreateWithoutEventInput>
  }

  export type EventRsvpUpdateWithWhereUniqueWithoutEventInput = {
    where: EventRsvpWhereUniqueInput
    data: XOR<EventRsvpUpdateWithoutEventInput, EventRsvpUncheckedUpdateWithoutEventInput>
  }

  export type EventRsvpUpdateManyWithWhereWithoutEventInput = {
    where: EventRsvpScalarWhereInput
    data: XOR<EventRsvpUpdateManyMutationInput, EventRsvpUncheckedUpdateManyWithoutEventInput>
  }

  export type EventRsvpScalarWhereInput = {
    AND?: EventRsvpScalarWhereInput | EventRsvpScalarWhereInput[]
    OR?: EventRsvpScalarWhereInput[]
    NOT?: EventRsvpScalarWhereInput | EventRsvpScalarWhereInput[]
    eventId?: UuidFilter<"EventRsvp"> | string
    userId?: UuidFilter<"EventRsvp"> | string
    status?: StringFilter<"EventRsvp"> | string
    updatedAt?: DateTimeFilter<"EventRsvp"> | Date | string
  }

  export type CommunityEventCreateWithoutRsvpsInput = {
    id?: string
    communityId?: string | null
    hostId: string
    title: string
    startsAt: Date | string
    timezone: string
    location: string
    createdAt?: Date | string
  }

  export type CommunityEventUncheckedCreateWithoutRsvpsInput = {
    id?: string
    communityId?: string | null
    hostId: string
    title: string
    startsAt: Date | string
    timezone: string
    location: string
    createdAt?: Date | string
  }

  export type CommunityEventCreateOrConnectWithoutRsvpsInput = {
    where: CommunityEventWhereUniqueInput
    create: XOR<CommunityEventCreateWithoutRsvpsInput, CommunityEventUncheckedCreateWithoutRsvpsInput>
  }

  export type CommunityEventUpsertWithoutRsvpsInput = {
    update: XOR<CommunityEventUpdateWithoutRsvpsInput, CommunityEventUncheckedUpdateWithoutRsvpsInput>
    create: XOR<CommunityEventCreateWithoutRsvpsInput, CommunityEventUncheckedCreateWithoutRsvpsInput>
    where?: CommunityEventWhereInput
  }

  export type CommunityEventUpdateToOneWithWhereWithoutRsvpsInput = {
    where?: CommunityEventWhereInput
    data: XOR<CommunityEventUpdateWithoutRsvpsInput, CommunityEventUncheckedUpdateWithoutRsvpsInput>
  }

  export type CommunityEventUpdateWithoutRsvpsInput = {
    id?: StringFieldUpdateOperationsInput | string
    communityId?: NullableStringFieldUpdateOperationsInput | string | null
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    startsAt?: DateTimeFieldUpdateOperationsInput | Date | string
    timezone?: StringFieldUpdateOperationsInput | string
    location?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CommunityEventUncheckedUpdateWithoutRsvpsInput = {
    id?: StringFieldUpdateOperationsInput | string
    communityId?: NullableStringFieldUpdateOperationsInput | string | null
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    startsAt?: DateTimeFieldUpdateOperationsInput | Date | string
    timezone?: StringFieldUpdateOperationsInput | string
    location?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CommunityMemberCreateManyCommunityInput = {
    userId: string
    role?: string
    joinedAt?: Date | string
  }

  export type ModerationItemCreateManyCommunityInput = {
    id?: string
    reporterId: string
    targetType: string
    targetId: string
    reason: string
    status?: string
    resolvedBy?: string | null
    note?: string | null
    createdAt?: Date | string
    resolvedAt?: Date | string | null
  }

  export type CommunityMemberUpdateWithoutCommunityInput = {
    userId?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CommunityMemberUncheckedUpdateWithoutCommunityInput = {
    userId?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type CommunityMemberUncheckedUpdateManyWithoutCommunityInput = {
    userId?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ModerationItemUpdateWithoutCommunityInput = {
    id?: StringFieldUpdateOperationsInput | string
    reporterId?: StringFieldUpdateOperationsInput | string
    targetType?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    reason?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    resolvedBy?: NullableStringFieldUpdateOperationsInput | string | null
    note?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    resolvedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type ModerationItemUncheckedUpdateWithoutCommunityInput = {
    id?: StringFieldUpdateOperationsInput | string
    reporterId?: StringFieldUpdateOperationsInput | string
    targetType?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    reason?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    resolvedBy?: NullableStringFieldUpdateOperationsInput | string | null
    note?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    resolvedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type ModerationItemUncheckedUpdateManyWithoutCommunityInput = {
    id?: StringFieldUpdateOperationsInput | string
    reporterId?: StringFieldUpdateOperationsInput | string
    targetType?: StringFieldUpdateOperationsInput | string
    targetId?: StringFieldUpdateOperationsInput | string
    reason?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    resolvedBy?: NullableStringFieldUpdateOperationsInput | string | null
    note?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    resolvedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type EventRsvpCreateManyEventInput = {
    userId: string
    status: string
    updatedAt?: Date | string
  }

  export type EventRsvpUpdateWithoutEventInput = {
    userId?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EventRsvpUncheckedUpdateWithoutEventInput = {
    userId?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EventRsvpUncheckedUpdateManyWithoutEventInput = {
    userId?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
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