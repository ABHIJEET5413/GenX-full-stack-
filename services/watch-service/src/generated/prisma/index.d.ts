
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
 * Model WatchParty
 * 
 */
export type WatchParty = $Result.DefaultSelection<Prisma.$WatchPartyPayload>
/**
 * Model WatchPartyMember
 * 
 */
export type WatchPartyMember = $Result.DefaultSelection<Prisma.$WatchPartyMemberPayload>
/**
 * Model WatchPartyChat
 * 
 */
export type WatchPartyChat = $Result.DefaultSelection<Prisma.$WatchPartyChatPayload>
/**
 * Model WatchOperation
 * 
 */
export type WatchOperation = $Result.DefaultSelection<Prisma.$WatchOperationPayload>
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
 * // Fetch zero or more WatchParties
 * const watchParties = await prisma.watchParty.findMany()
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
   * // Fetch zero or more WatchParties
   * const watchParties = await prisma.watchParty.findMany()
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
   * `prisma.watchParty`: Exposes CRUD operations for the **WatchParty** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more WatchParties
    * const watchParties = await prisma.watchParty.findMany()
    * ```
    */
  get watchParty(): Prisma.WatchPartyDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.watchPartyMember`: Exposes CRUD operations for the **WatchPartyMember** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more WatchPartyMembers
    * const watchPartyMembers = await prisma.watchPartyMember.findMany()
    * ```
    */
  get watchPartyMember(): Prisma.WatchPartyMemberDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.watchPartyChat`: Exposes CRUD operations for the **WatchPartyChat** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more WatchPartyChats
    * const watchPartyChats = await prisma.watchPartyChat.findMany()
    * ```
    */
  get watchPartyChat(): Prisma.WatchPartyChatDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.watchOperation`: Exposes CRUD operations for the **WatchOperation** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more WatchOperations
    * const watchOperations = await prisma.watchOperation.findMany()
    * ```
    */
  get watchOperation(): Prisma.WatchOperationDelegate<ExtArgs, ClientOptions>;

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
    WatchParty: 'WatchParty',
    WatchPartyMember: 'WatchPartyMember',
    WatchPartyChat: 'WatchPartyChat',
    WatchOperation: 'WatchOperation',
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
      modelProps: "watchParty" | "watchPartyMember" | "watchPartyChat" | "watchOperation" | "outboxEvent"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      WatchParty: {
        payload: Prisma.$WatchPartyPayload<ExtArgs>
        fields: Prisma.WatchPartyFieldRefs
        operations: {
          findUnique: {
            args: Prisma.WatchPartyFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.WatchPartyFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyPayload>
          }
          findFirst: {
            args: Prisma.WatchPartyFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.WatchPartyFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyPayload>
          }
          findMany: {
            args: Prisma.WatchPartyFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyPayload>[]
          }
          create: {
            args: Prisma.WatchPartyCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyPayload>
          }
          createMany: {
            args: Prisma.WatchPartyCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.WatchPartyCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyPayload>[]
          }
          delete: {
            args: Prisma.WatchPartyDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyPayload>
          }
          update: {
            args: Prisma.WatchPartyUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyPayload>
          }
          deleteMany: {
            args: Prisma.WatchPartyDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.WatchPartyUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.WatchPartyUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyPayload>[]
          }
          upsert: {
            args: Prisma.WatchPartyUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyPayload>
          }
          aggregate: {
            args: Prisma.WatchPartyAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateWatchParty>
          }
          groupBy: {
            args: Prisma.WatchPartyGroupByArgs<ExtArgs>
            result: $Utils.Optional<WatchPartyGroupByOutputType>[]
          }
          count: {
            args: Prisma.WatchPartyCountArgs<ExtArgs>
            result: $Utils.Optional<WatchPartyCountAggregateOutputType> | number
          }
        }
      }
      WatchPartyMember: {
        payload: Prisma.$WatchPartyMemberPayload<ExtArgs>
        fields: Prisma.WatchPartyMemberFieldRefs
        operations: {
          findUnique: {
            args: Prisma.WatchPartyMemberFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyMemberPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.WatchPartyMemberFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyMemberPayload>
          }
          findFirst: {
            args: Prisma.WatchPartyMemberFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyMemberPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.WatchPartyMemberFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyMemberPayload>
          }
          findMany: {
            args: Prisma.WatchPartyMemberFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyMemberPayload>[]
          }
          create: {
            args: Prisma.WatchPartyMemberCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyMemberPayload>
          }
          createMany: {
            args: Prisma.WatchPartyMemberCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.WatchPartyMemberCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyMemberPayload>[]
          }
          delete: {
            args: Prisma.WatchPartyMemberDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyMemberPayload>
          }
          update: {
            args: Prisma.WatchPartyMemberUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyMemberPayload>
          }
          deleteMany: {
            args: Prisma.WatchPartyMemberDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.WatchPartyMemberUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.WatchPartyMemberUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyMemberPayload>[]
          }
          upsert: {
            args: Prisma.WatchPartyMemberUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyMemberPayload>
          }
          aggregate: {
            args: Prisma.WatchPartyMemberAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateWatchPartyMember>
          }
          groupBy: {
            args: Prisma.WatchPartyMemberGroupByArgs<ExtArgs>
            result: $Utils.Optional<WatchPartyMemberGroupByOutputType>[]
          }
          count: {
            args: Prisma.WatchPartyMemberCountArgs<ExtArgs>
            result: $Utils.Optional<WatchPartyMemberCountAggregateOutputType> | number
          }
        }
      }
      WatchPartyChat: {
        payload: Prisma.$WatchPartyChatPayload<ExtArgs>
        fields: Prisma.WatchPartyChatFieldRefs
        operations: {
          findUnique: {
            args: Prisma.WatchPartyChatFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyChatPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.WatchPartyChatFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyChatPayload>
          }
          findFirst: {
            args: Prisma.WatchPartyChatFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyChatPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.WatchPartyChatFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyChatPayload>
          }
          findMany: {
            args: Prisma.WatchPartyChatFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyChatPayload>[]
          }
          create: {
            args: Prisma.WatchPartyChatCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyChatPayload>
          }
          createMany: {
            args: Prisma.WatchPartyChatCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.WatchPartyChatCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyChatPayload>[]
          }
          delete: {
            args: Prisma.WatchPartyChatDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyChatPayload>
          }
          update: {
            args: Prisma.WatchPartyChatUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyChatPayload>
          }
          deleteMany: {
            args: Prisma.WatchPartyChatDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.WatchPartyChatUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.WatchPartyChatUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyChatPayload>[]
          }
          upsert: {
            args: Prisma.WatchPartyChatUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchPartyChatPayload>
          }
          aggregate: {
            args: Prisma.WatchPartyChatAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateWatchPartyChat>
          }
          groupBy: {
            args: Prisma.WatchPartyChatGroupByArgs<ExtArgs>
            result: $Utils.Optional<WatchPartyChatGroupByOutputType>[]
          }
          count: {
            args: Prisma.WatchPartyChatCountArgs<ExtArgs>
            result: $Utils.Optional<WatchPartyChatCountAggregateOutputType> | number
          }
        }
      }
      WatchOperation: {
        payload: Prisma.$WatchOperationPayload<ExtArgs>
        fields: Prisma.WatchOperationFieldRefs
        operations: {
          findUnique: {
            args: Prisma.WatchOperationFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchOperationPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.WatchOperationFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchOperationPayload>
          }
          findFirst: {
            args: Prisma.WatchOperationFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchOperationPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.WatchOperationFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchOperationPayload>
          }
          findMany: {
            args: Prisma.WatchOperationFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchOperationPayload>[]
          }
          create: {
            args: Prisma.WatchOperationCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchOperationPayload>
          }
          createMany: {
            args: Prisma.WatchOperationCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.WatchOperationCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchOperationPayload>[]
          }
          delete: {
            args: Prisma.WatchOperationDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchOperationPayload>
          }
          update: {
            args: Prisma.WatchOperationUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchOperationPayload>
          }
          deleteMany: {
            args: Prisma.WatchOperationDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.WatchOperationUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.WatchOperationUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchOperationPayload>[]
          }
          upsert: {
            args: Prisma.WatchOperationUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$WatchOperationPayload>
          }
          aggregate: {
            args: Prisma.WatchOperationAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateWatchOperation>
          }
          groupBy: {
            args: Prisma.WatchOperationGroupByArgs<ExtArgs>
            result: $Utils.Optional<WatchOperationGroupByOutputType>[]
          }
          count: {
            args: Prisma.WatchOperationCountArgs<ExtArgs>
            result: $Utils.Optional<WatchOperationCountAggregateOutputType> | number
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
    watchParty?: WatchPartyOmit
    watchPartyMember?: WatchPartyMemberOmit
    watchPartyChat?: WatchPartyChatOmit
    watchOperation?: WatchOperationOmit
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
   * Count Type WatchPartyCountOutputType
   */

  export type WatchPartyCountOutputType = {
    members: number
    chat: number
  }

  export type WatchPartyCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    members?: boolean | WatchPartyCountOutputTypeCountMembersArgs
    chat?: boolean | WatchPartyCountOutputTypeCountChatArgs
  }

  // Custom InputTypes
  /**
   * WatchPartyCountOutputType without action
   */
  export type WatchPartyCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyCountOutputType
     */
    select?: WatchPartyCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * WatchPartyCountOutputType without action
   */
  export type WatchPartyCountOutputTypeCountMembersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: WatchPartyMemberWhereInput
  }

  /**
   * WatchPartyCountOutputType without action
   */
  export type WatchPartyCountOutputTypeCountChatArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: WatchPartyChatWhereInput
  }


  /**
   * Models
   */

  /**
   * Model WatchParty
   */

  export type AggregateWatchParty = {
    _count: WatchPartyCountAggregateOutputType | null
    _avg: WatchPartyAvgAggregateOutputType | null
    _sum: WatchPartySumAggregateOutputType | null
    _min: WatchPartyMinAggregateOutputType | null
    _max: WatchPartyMaxAggregateOutputType | null
  }

  export type WatchPartyAvgAggregateOutputType = {
    positionMs: number | null
    playbackRate: number | null
    serverTimestampMs: number | null
    version: number | null
  }

  export type WatchPartySumAggregateOutputType = {
    positionMs: number | null
    playbackRate: number | null
    serverTimestampMs: bigint | null
    version: number | null
  }

  export type WatchPartyMinAggregateOutputType = {
    id: string | null
    hostId: string | null
    title: string | null
    sourceType: string | null
    sourceUrl: string | null
    status: string | null
    positionMs: number | null
    playbackRate: number | null
    serverTimestampMs: bigint | null
    version: number | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type WatchPartyMaxAggregateOutputType = {
    id: string | null
    hostId: string | null
    title: string | null
    sourceType: string | null
    sourceUrl: string | null
    status: string | null
    positionMs: number | null
    playbackRate: number | null
    serverTimestampMs: bigint | null
    version: number | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type WatchPartyCountAggregateOutputType = {
    id: number
    hostId: number
    title: number
    sourceType: number
    sourceUrl: number
    status: number
    positionMs: number
    playbackRate: number
    serverTimestampMs: number
    version: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type WatchPartyAvgAggregateInputType = {
    positionMs?: true
    playbackRate?: true
    serverTimestampMs?: true
    version?: true
  }

  export type WatchPartySumAggregateInputType = {
    positionMs?: true
    playbackRate?: true
    serverTimestampMs?: true
    version?: true
  }

  export type WatchPartyMinAggregateInputType = {
    id?: true
    hostId?: true
    title?: true
    sourceType?: true
    sourceUrl?: true
    status?: true
    positionMs?: true
    playbackRate?: true
    serverTimestampMs?: true
    version?: true
    createdAt?: true
    updatedAt?: true
  }

  export type WatchPartyMaxAggregateInputType = {
    id?: true
    hostId?: true
    title?: true
    sourceType?: true
    sourceUrl?: true
    status?: true
    positionMs?: true
    playbackRate?: true
    serverTimestampMs?: true
    version?: true
    createdAt?: true
    updatedAt?: true
  }

  export type WatchPartyCountAggregateInputType = {
    id?: true
    hostId?: true
    title?: true
    sourceType?: true
    sourceUrl?: true
    status?: true
    positionMs?: true
    playbackRate?: true
    serverTimestampMs?: true
    version?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type WatchPartyAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which WatchParty to aggregate.
     */
    where?: WatchPartyWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchParties to fetch.
     */
    orderBy?: WatchPartyOrderByWithRelationInput | WatchPartyOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: WatchPartyWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchParties from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchParties.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned WatchParties
    **/
    _count?: true | WatchPartyCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: WatchPartyAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: WatchPartySumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: WatchPartyMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: WatchPartyMaxAggregateInputType
  }

  export type GetWatchPartyAggregateType<T extends WatchPartyAggregateArgs> = {
        [P in keyof T & keyof AggregateWatchParty]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateWatchParty[P]>
      : GetScalarType<T[P], AggregateWatchParty[P]>
  }




  export type WatchPartyGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: WatchPartyWhereInput
    orderBy?: WatchPartyOrderByWithAggregationInput | WatchPartyOrderByWithAggregationInput[]
    by: WatchPartyScalarFieldEnum[] | WatchPartyScalarFieldEnum
    having?: WatchPartyScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: WatchPartyCountAggregateInputType | true
    _avg?: WatchPartyAvgAggregateInputType
    _sum?: WatchPartySumAggregateInputType
    _min?: WatchPartyMinAggregateInputType
    _max?: WatchPartyMaxAggregateInputType
  }

  export type WatchPartyGroupByOutputType = {
    id: string
    hostId: string
    title: string
    sourceType: string
    sourceUrl: string
    status: string
    positionMs: number
    playbackRate: number
    serverTimestampMs: bigint
    version: number
    createdAt: Date
    updatedAt: Date
    _count: WatchPartyCountAggregateOutputType | null
    _avg: WatchPartyAvgAggregateOutputType | null
    _sum: WatchPartySumAggregateOutputType | null
    _min: WatchPartyMinAggregateOutputType | null
    _max: WatchPartyMaxAggregateOutputType | null
  }

  type GetWatchPartyGroupByPayload<T extends WatchPartyGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<WatchPartyGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof WatchPartyGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], WatchPartyGroupByOutputType[P]>
            : GetScalarType<T[P], WatchPartyGroupByOutputType[P]>
        }
      >
    >


  export type WatchPartySelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    hostId?: boolean
    title?: boolean
    sourceType?: boolean
    sourceUrl?: boolean
    status?: boolean
    positionMs?: boolean
    playbackRate?: boolean
    serverTimestampMs?: boolean
    version?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    members?: boolean | WatchParty$membersArgs<ExtArgs>
    chat?: boolean | WatchParty$chatArgs<ExtArgs>
    _count?: boolean | WatchPartyCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["watchParty"]>

  export type WatchPartySelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    hostId?: boolean
    title?: boolean
    sourceType?: boolean
    sourceUrl?: boolean
    status?: boolean
    positionMs?: boolean
    playbackRate?: boolean
    serverTimestampMs?: boolean
    version?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["watchParty"]>

  export type WatchPartySelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    hostId?: boolean
    title?: boolean
    sourceType?: boolean
    sourceUrl?: boolean
    status?: boolean
    positionMs?: boolean
    playbackRate?: boolean
    serverTimestampMs?: boolean
    version?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["watchParty"]>

  export type WatchPartySelectScalar = {
    id?: boolean
    hostId?: boolean
    title?: boolean
    sourceType?: boolean
    sourceUrl?: boolean
    status?: boolean
    positionMs?: boolean
    playbackRate?: boolean
    serverTimestampMs?: boolean
    version?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type WatchPartyOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "hostId" | "title" | "sourceType" | "sourceUrl" | "status" | "positionMs" | "playbackRate" | "serverTimestampMs" | "version" | "createdAt" | "updatedAt", ExtArgs["result"]["watchParty"]>
  export type WatchPartyInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    members?: boolean | WatchParty$membersArgs<ExtArgs>
    chat?: boolean | WatchParty$chatArgs<ExtArgs>
    _count?: boolean | WatchPartyCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type WatchPartyIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type WatchPartyIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $WatchPartyPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "WatchParty"
    objects: {
      members: Prisma.$WatchPartyMemberPayload<ExtArgs>[]
      chat: Prisma.$WatchPartyChatPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      hostId: string
      title: string
      sourceType: string
      sourceUrl: string
      status: string
      positionMs: number
      playbackRate: number
      serverTimestampMs: bigint
      version: number
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["watchParty"]>
    composites: {}
  }

  type WatchPartyGetPayload<S extends boolean | null | undefined | WatchPartyDefaultArgs> = $Result.GetResult<Prisma.$WatchPartyPayload, S>

  type WatchPartyCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<WatchPartyFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: WatchPartyCountAggregateInputType | true
    }

  export interface WatchPartyDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['WatchParty'], meta: { name: 'WatchParty' } }
    /**
     * Find zero or one WatchParty that matches the filter.
     * @param {WatchPartyFindUniqueArgs} args - Arguments to find a WatchParty
     * @example
     * // Get one WatchParty
     * const watchParty = await prisma.watchParty.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends WatchPartyFindUniqueArgs>(args: SelectSubset<T, WatchPartyFindUniqueArgs<ExtArgs>>): Prisma__WatchPartyClient<$Result.GetResult<Prisma.$WatchPartyPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one WatchParty that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {WatchPartyFindUniqueOrThrowArgs} args - Arguments to find a WatchParty
     * @example
     * // Get one WatchParty
     * const watchParty = await prisma.watchParty.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends WatchPartyFindUniqueOrThrowArgs>(args: SelectSubset<T, WatchPartyFindUniqueOrThrowArgs<ExtArgs>>): Prisma__WatchPartyClient<$Result.GetResult<Prisma.$WatchPartyPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first WatchParty that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyFindFirstArgs} args - Arguments to find a WatchParty
     * @example
     * // Get one WatchParty
     * const watchParty = await prisma.watchParty.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends WatchPartyFindFirstArgs>(args?: SelectSubset<T, WatchPartyFindFirstArgs<ExtArgs>>): Prisma__WatchPartyClient<$Result.GetResult<Prisma.$WatchPartyPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first WatchParty that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyFindFirstOrThrowArgs} args - Arguments to find a WatchParty
     * @example
     * // Get one WatchParty
     * const watchParty = await prisma.watchParty.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends WatchPartyFindFirstOrThrowArgs>(args?: SelectSubset<T, WatchPartyFindFirstOrThrowArgs<ExtArgs>>): Prisma__WatchPartyClient<$Result.GetResult<Prisma.$WatchPartyPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more WatchParties that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all WatchParties
     * const watchParties = await prisma.watchParty.findMany()
     * 
     * // Get first 10 WatchParties
     * const watchParties = await prisma.watchParty.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const watchPartyWithIdOnly = await prisma.watchParty.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends WatchPartyFindManyArgs>(args?: SelectSubset<T, WatchPartyFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WatchPartyPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a WatchParty.
     * @param {WatchPartyCreateArgs} args - Arguments to create a WatchParty.
     * @example
     * // Create one WatchParty
     * const WatchParty = await prisma.watchParty.create({
     *   data: {
     *     // ... data to create a WatchParty
     *   }
     * })
     * 
     */
    create<T extends WatchPartyCreateArgs>(args: SelectSubset<T, WatchPartyCreateArgs<ExtArgs>>): Prisma__WatchPartyClient<$Result.GetResult<Prisma.$WatchPartyPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many WatchParties.
     * @param {WatchPartyCreateManyArgs} args - Arguments to create many WatchParties.
     * @example
     * // Create many WatchParties
     * const watchParty = await prisma.watchParty.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends WatchPartyCreateManyArgs>(args?: SelectSubset<T, WatchPartyCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many WatchParties and returns the data saved in the database.
     * @param {WatchPartyCreateManyAndReturnArgs} args - Arguments to create many WatchParties.
     * @example
     * // Create many WatchParties
     * const watchParty = await prisma.watchParty.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many WatchParties and only return the `id`
     * const watchPartyWithIdOnly = await prisma.watchParty.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends WatchPartyCreateManyAndReturnArgs>(args?: SelectSubset<T, WatchPartyCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WatchPartyPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a WatchParty.
     * @param {WatchPartyDeleteArgs} args - Arguments to delete one WatchParty.
     * @example
     * // Delete one WatchParty
     * const WatchParty = await prisma.watchParty.delete({
     *   where: {
     *     // ... filter to delete one WatchParty
     *   }
     * })
     * 
     */
    delete<T extends WatchPartyDeleteArgs>(args: SelectSubset<T, WatchPartyDeleteArgs<ExtArgs>>): Prisma__WatchPartyClient<$Result.GetResult<Prisma.$WatchPartyPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one WatchParty.
     * @param {WatchPartyUpdateArgs} args - Arguments to update one WatchParty.
     * @example
     * // Update one WatchParty
     * const watchParty = await prisma.watchParty.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends WatchPartyUpdateArgs>(args: SelectSubset<T, WatchPartyUpdateArgs<ExtArgs>>): Prisma__WatchPartyClient<$Result.GetResult<Prisma.$WatchPartyPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more WatchParties.
     * @param {WatchPartyDeleteManyArgs} args - Arguments to filter WatchParties to delete.
     * @example
     * // Delete a few WatchParties
     * const { count } = await prisma.watchParty.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends WatchPartyDeleteManyArgs>(args?: SelectSubset<T, WatchPartyDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more WatchParties.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many WatchParties
     * const watchParty = await prisma.watchParty.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends WatchPartyUpdateManyArgs>(args: SelectSubset<T, WatchPartyUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more WatchParties and returns the data updated in the database.
     * @param {WatchPartyUpdateManyAndReturnArgs} args - Arguments to update many WatchParties.
     * @example
     * // Update many WatchParties
     * const watchParty = await prisma.watchParty.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more WatchParties and only return the `id`
     * const watchPartyWithIdOnly = await prisma.watchParty.updateManyAndReturn({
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
    updateManyAndReturn<T extends WatchPartyUpdateManyAndReturnArgs>(args: SelectSubset<T, WatchPartyUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WatchPartyPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one WatchParty.
     * @param {WatchPartyUpsertArgs} args - Arguments to update or create a WatchParty.
     * @example
     * // Update or create a WatchParty
     * const watchParty = await prisma.watchParty.upsert({
     *   create: {
     *     // ... data to create a WatchParty
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the WatchParty we want to update
     *   }
     * })
     */
    upsert<T extends WatchPartyUpsertArgs>(args: SelectSubset<T, WatchPartyUpsertArgs<ExtArgs>>): Prisma__WatchPartyClient<$Result.GetResult<Prisma.$WatchPartyPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of WatchParties.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyCountArgs} args - Arguments to filter WatchParties to count.
     * @example
     * // Count the number of WatchParties
     * const count = await prisma.watchParty.count({
     *   where: {
     *     // ... the filter for the WatchParties we want to count
     *   }
     * })
    **/
    count<T extends WatchPartyCountArgs>(
      args?: Subset<T, WatchPartyCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], WatchPartyCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a WatchParty.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends WatchPartyAggregateArgs>(args: Subset<T, WatchPartyAggregateArgs>): Prisma.PrismaPromise<GetWatchPartyAggregateType<T>>

    /**
     * Group by WatchParty.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyGroupByArgs} args - Group by arguments.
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
      T extends WatchPartyGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: WatchPartyGroupByArgs['orderBy'] }
        : { orderBy?: WatchPartyGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, WatchPartyGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetWatchPartyGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the WatchParty model
   */
  readonly fields: WatchPartyFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for WatchParty.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__WatchPartyClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    members<T extends WatchParty$membersArgs<ExtArgs> = {}>(args?: Subset<T, WatchParty$membersArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WatchPartyMemberPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    chat<T extends WatchParty$chatArgs<ExtArgs> = {}>(args?: Subset<T, WatchParty$chatArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WatchPartyChatPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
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
   * Fields of the WatchParty model
   */
  interface WatchPartyFieldRefs {
    readonly id: FieldRef<"WatchParty", 'String'>
    readonly hostId: FieldRef<"WatchParty", 'String'>
    readonly title: FieldRef<"WatchParty", 'String'>
    readonly sourceType: FieldRef<"WatchParty", 'String'>
    readonly sourceUrl: FieldRef<"WatchParty", 'String'>
    readonly status: FieldRef<"WatchParty", 'String'>
    readonly positionMs: FieldRef<"WatchParty", 'Int'>
    readonly playbackRate: FieldRef<"WatchParty", 'Float'>
    readonly serverTimestampMs: FieldRef<"WatchParty", 'BigInt'>
    readonly version: FieldRef<"WatchParty", 'Int'>
    readonly createdAt: FieldRef<"WatchParty", 'DateTime'>
    readonly updatedAt: FieldRef<"WatchParty", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * WatchParty findUnique
   */
  export type WatchPartyFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchParty
     */
    select?: WatchPartySelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchParty
     */
    omit?: WatchPartyOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyInclude<ExtArgs> | null
    /**
     * Filter, which WatchParty to fetch.
     */
    where: WatchPartyWhereUniqueInput
  }

  /**
   * WatchParty findUniqueOrThrow
   */
  export type WatchPartyFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchParty
     */
    select?: WatchPartySelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchParty
     */
    omit?: WatchPartyOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyInclude<ExtArgs> | null
    /**
     * Filter, which WatchParty to fetch.
     */
    where: WatchPartyWhereUniqueInput
  }

  /**
   * WatchParty findFirst
   */
  export type WatchPartyFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchParty
     */
    select?: WatchPartySelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchParty
     */
    omit?: WatchPartyOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyInclude<ExtArgs> | null
    /**
     * Filter, which WatchParty to fetch.
     */
    where?: WatchPartyWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchParties to fetch.
     */
    orderBy?: WatchPartyOrderByWithRelationInput | WatchPartyOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for WatchParties.
     */
    cursor?: WatchPartyWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchParties from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchParties.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of WatchParties.
     */
    distinct?: WatchPartyScalarFieldEnum | WatchPartyScalarFieldEnum[]
  }

  /**
   * WatchParty findFirstOrThrow
   */
  export type WatchPartyFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchParty
     */
    select?: WatchPartySelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchParty
     */
    omit?: WatchPartyOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyInclude<ExtArgs> | null
    /**
     * Filter, which WatchParty to fetch.
     */
    where?: WatchPartyWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchParties to fetch.
     */
    orderBy?: WatchPartyOrderByWithRelationInput | WatchPartyOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for WatchParties.
     */
    cursor?: WatchPartyWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchParties from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchParties.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of WatchParties.
     */
    distinct?: WatchPartyScalarFieldEnum | WatchPartyScalarFieldEnum[]
  }

  /**
   * WatchParty findMany
   */
  export type WatchPartyFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchParty
     */
    select?: WatchPartySelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchParty
     */
    omit?: WatchPartyOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyInclude<ExtArgs> | null
    /**
     * Filter, which WatchParties to fetch.
     */
    where?: WatchPartyWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchParties to fetch.
     */
    orderBy?: WatchPartyOrderByWithRelationInput | WatchPartyOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing WatchParties.
     */
    cursor?: WatchPartyWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchParties from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchParties.
     */
    skip?: number
    distinct?: WatchPartyScalarFieldEnum | WatchPartyScalarFieldEnum[]
  }

  /**
   * WatchParty create
   */
  export type WatchPartyCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchParty
     */
    select?: WatchPartySelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchParty
     */
    omit?: WatchPartyOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyInclude<ExtArgs> | null
    /**
     * The data needed to create a WatchParty.
     */
    data: XOR<WatchPartyCreateInput, WatchPartyUncheckedCreateInput>
  }

  /**
   * WatchParty createMany
   */
  export type WatchPartyCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many WatchParties.
     */
    data: WatchPartyCreateManyInput | WatchPartyCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * WatchParty createManyAndReturn
   */
  export type WatchPartyCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchParty
     */
    select?: WatchPartySelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the WatchParty
     */
    omit?: WatchPartyOmit<ExtArgs> | null
    /**
     * The data used to create many WatchParties.
     */
    data: WatchPartyCreateManyInput | WatchPartyCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * WatchParty update
   */
  export type WatchPartyUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchParty
     */
    select?: WatchPartySelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchParty
     */
    omit?: WatchPartyOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyInclude<ExtArgs> | null
    /**
     * The data needed to update a WatchParty.
     */
    data: XOR<WatchPartyUpdateInput, WatchPartyUncheckedUpdateInput>
    /**
     * Choose, which WatchParty to update.
     */
    where: WatchPartyWhereUniqueInput
  }

  /**
   * WatchParty updateMany
   */
  export type WatchPartyUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update WatchParties.
     */
    data: XOR<WatchPartyUpdateManyMutationInput, WatchPartyUncheckedUpdateManyInput>
    /**
     * Filter which WatchParties to update
     */
    where?: WatchPartyWhereInput
    /**
     * Limit how many WatchParties to update.
     */
    limit?: number
  }

  /**
   * WatchParty updateManyAndReturn
   */
  export type WatchPartyUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchParty
     */
    select?: WatchPartySelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the WatchParty
     */
    omit?: WatchPartyOmit<ExtArgs> | null
    /**
     * The data used to update WatchParties.
     */
    data: XOR<WatchPartyUpdateManyMutationInput, WatchPartyUncheckedUpdateManyInput>
    /**
     * Filter which WatchParties to update
     */
    where?: WatchPartyWhereInput
    /**
     * Limit how many WatchParties to update.
     */
    limit?: number
  }

  /**
   * WatchParty upsert
   */
  export type WatchPartyUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchParty
     */
    select?: WatchPartySelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchParty
     */
    omit?: WatchPartyOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyInclude<ExtArgs> | null
    /**
     * The filter to search for the WatchParty to update in case it exists.
     */
    where: WatchPartyWhereUniqueInput
    /**
     * In case the WatchParty found by the `where` argument doesn't exist, create a new WatchParty with this data.
     */
    create: XOR<WatchPartyCreateInput, WatchPartyUncheckedCreateInput>
    /**
     * In case the WatchParty was found with the provided `where` argument, update it with this data.
     */
    update: XOR<WatchPartyUpdateInput, WatchPartyUncheckedUpdateInput>
  }

  /**
   * WatchParty delete
   */
  export type WatchPartyDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchParty
     */
    select?: WatchPartySelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchParty
     */
    omit?: WatchPartyOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyInclude<ExtArgs> | null
    /**
     * Filter which WatchParty to delete.
     */
    where: WatchPartyWhereUniqueInput
  }

  /**
   * WatchParty deleteMany
   */
  export type WatchPartyDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which WatchParties to delete
     */
    where?: WatchPartyWhereInput
    /**
     * Limit how many WatchParties to delete.
     */
    limit?: number
  }

  /**
   * WatchParty.members
   */
  export type WatchParty$membersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyMember
     */
    select?: WatchPartyMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyMember
     */
    omit?: WatchPartyMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyMemberInclude<ExtArgs> | null
    where?: WatchPartyMemberWhereInput
    orderBy?: WatchPartyMemberOrderByWithRelationInput | WatchPartyMemberOrderByWithRelationInput[]
    cursor?: WatchPartyMemberWhereUniqueInput
    take?: number
    skip?: number
    distinct?: WatchPartyMemberScalarFieldEnum | WatchPartyMemberScalarFieldEnum[]
  }

  /**
   * WatchParty.chat
   */
  export type WatchParty$chatArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyChat
     */
    select?: WatchPartyChatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyChat
     */
    omit?: WatchPartyChatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyChatInclude<ExtArgs> | null
    where?: WatchPartyChatWhereInput
    orderBy?: WatchPartyChatOrderByWithRelationInput | WatchPartyChatOrderByWithRelationInput[]
    cursor?: WatchPartyChatWhereUniqueInput
    take?: number
    skip?: number
    distinct?: WatchPartyChatScalarFieldEnum | WatchPartyChatScalarFieldEnum[]
  }

  /**
   * WatchParty without action
   */
  export type WatchPartyDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchParty
     */
    select?: WatchPartySelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchParty
     */
    omit?: WatchPartyOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyInclude<ExtArgs> | null
  }


  /**
   * Model WatchPartyMember
   */

  export type AggregateWatchPartyMember = {
    _count: WatchPartyMemberCountAggregateOutputType | null
    _min: WatchPartyMemberMinAggregateOutputType | null
    _max: WatchPartyMemberMaxAggregateOutputType | null
  }

  export type WatchPartyMemberMinAggregateOutputType = {
    partyId: string | null
    userId: string | null
    joinedAt: Date | null
  }

  export type WatchPartyMemberMaxAggregateOutputType = {
    partyId: string | null
    userId: string | null
    joinedAt: Date | null
  }

  export type WatchPartyMemberCountAggregateOutputType = {
    partyId: number
    userId: number
    joinedAt: number
    _all: number
  }


  export type WatchPartyMemberMinAggregateInputType = {
    partyId?: true
    userId?: true
    joinedAt?: true
  }

  export type WatchPartyMemberMaxAggregateInputType = {
    partyId?: true
    userId?: true
    joinedAt?: true
  }

  export type WatchPartyMemberCountAggregateInputType = {
    partyId?: true
    userId?: true
    joinedAt?: true
    _all?: true
  }

  export type WatchPartyMemberAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which WatchPartyMember to aggregate.
     */
    where?: WatchPartyMemberWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchPartyMembers to fetch.
     */
    orderBy?: WatchPartyMemberOrderByWithRelationInput | WatchPartyMemberOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: WatchPartyMemberWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchPartyMembers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchPartyMembers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned WatchPartyMembers
    **/
    _count?: true | WatchPartyMemberCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: WatchPartyMemberMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: WatchPartyMemberMaxAggregateInputType
  }

  export type GetWatchPartyMemberAggregateType<T extends WatchPartyMemberAggregateArgs> = {
        [P in keyof T & keyof AggregateWatchPartyMember]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateWatchPartyMember[P]>
      : GetScalarType<T[P], AggregateWatchPartyMember[P]>
  }




  export type WatchPartyMemberGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: WatchPartyMemberWhereInput
    orderBy?: WatchPartyMemberOrderByWithAggregationInput | WatchPartyMemberOrderByWithAggregationInput[]
    by: WatchPartyMemberScalarFieldEnum[] | WatchPartyMemberScalarFieldEnum
    having?: WatchPartyMemberScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: WatchPartyMemberCountAggregateInputType | true
    _min?: WatchPartyMemberMinAggregateInputType
    _max?: WatchPartyMemberMaxAggregateInputType
  }

  export type WatchPartyMemberGroupByOutputType = {
    partyId: string
    userId: string
    joinedAt: Date
    _count: WatchPartyMemberCountAggregateOutputType | null
    _min: WatchPartyMemberMinAggregateOutputType | null
    _max: WatchPartyMemberMaxAggregateOutputType | null
  }

  type GetWatchPartyMemberGroupByPayload<T extends WatchPartyMemberGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<WatchPartyMemberGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof WatchPartyMemberGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], WatchPartyMemberGroupByOutputType[P]>
            : GetScalarType<T[P], WatchPartyMemberGroupByOutputType[P]>
        }
      >
    >


  export type WatchPartyMemberSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    partyId?: boolean
    userId?: boolean
    joinedAt?: boolean
    party?: boolean | WatchPartyDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["watchPartyMember"]>

  export type WatchPartyMemberSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    partyId?: boolean
    userId?: boolean
    joinedAt?: boolean
    party?: boolean | WatchPartyDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["watchPartyMember"]>

  export type WatchPartyMemberSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    partyId?: boolean
    userId?: boolean
    joinedAt?: boolean
    party?: boolean | WatchPartyDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["watchPartyMember"]>

  export type WatchPartyMemberSelectScalar = {
    partyId?: boolean
    userId?: boolean
    joinedAt?: boolean
  }

  export type WatchPartyMemberOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"partyId" | "userId" | "joinedAt", ExtArgs["result"]["watchPartyMember"]>
  export type WatchPartyMemberInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    party?: boolean | WatchPartyDefaultArgs<ExtArgs>
  }
  export type WatchPartyMemberIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    party?: boolean | WatchPartyDefaultArgs<ExtArgs>
  }
  export type WatchPartyMemberIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    party?: boolean | WatchPartyDefaultArgs<ExtArgs>
  }

  export type $WatchPartyMemberPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "WatchPartyMember"
    objects: {
      party: Prisma.$WatchPartyPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      partyId: string
      userId: string
      joinedAt: Date
    }, ExtArgs["result"]["watchPartyMember"]>
    composites: {}
  }

  type WatchPartyMemberGetPayload<S extends boolean | null | undefined | WatchPartyMemberDefaultArgs> = $Result.GetResult<Prisma.$WatchPartyMemberPayload, S>

  type WatchPartyMemberCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<WatchPartyMemberFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: WatchPartyMemberCountAggregateInputType | true
    }

  export interface WatchPartyMemberDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['WatchPartyMember'], meta: { name: 'WatchPartyMember' } }
    /**
     * Find zero or one WatchPartyMember that matches the filter.
     * @param {WatchPartyMemberFindUniqueArgs} args - Arguments to find a WatchPartyMember
     * @example
     * // Get one WatchPartyMember
     * const watchPartyMember = await prisma.watchPartyMember.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends WatchPartyMemberFindUniqueArgs>(args: SelectSubset<T, WatchPartyMemberFindUniqueArgs<ExtArgs>>): Prisma__WatchPartyMemberClient<$Result.GetResult<Prisma.$WatchPartyMemberPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one WatchPartyMember that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {WatchPartyMemberFindUniqueOrThrowArgs} args - Arguments to find a WatchPartyMember
     * @example
     * // Get one WatchPartyMember
     * const watchPartyMember = await prisma.watchPartyMember.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends WatchPartyMemberFindUniqueOrThrowArgs>(args: SelectSubset<T, WatchPartyMemberFindUniqueOrThrowArgs<ExtArgs>>): Prisma__WatchPartyMemberClient<$Result.GetResult<Prisma.$WatchPartyMemberPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first WatchPartyMember that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyMemberFindFirstArgs} args - Arguments to find a WatchPartyMember
     * @example
     * // Get one WatchPartyMember
     * const watchPartyMember = await prisma.watchPartyMember.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends WatchPartyMemberFindFirstArgs>(args?: SelectSubset<T, WatchPartyMemberFindFirstArgs<ExtArgs>>): Prisma__WatchPartyMemberClient<$Result.GetResult<Prisma.$WatchPartyMemberPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first WatchPartyMember that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyMemberFindFirstOrThrowArgs} args - Arguments to find a WatchPartyMember
     * @example
     * // Get one WatchPartyMember
     * const watchPartyMember = await prisma.watchPartyMember.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends WatchPartyMemberFindFirstOrThrowArgs>(args?: SelectSubset<T, WatchPartyMemberFindFirstOrThrowArgs<ExtArgs>>): Prisma__WatchPartyMemberClient<$Result.GetResult<Prisma.$WatchPartyMemberPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more WatchPartyMembers that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyMemberFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all WatchPartyMembers
     * const watchPartyMembers = await prisma.watchPartyMember.findMany()
     * 
     * // Get first 10 WatchPartyMembers
     * const watchPartyMembers = await prisma.watchPartyMember.findMany({ take: 10 })
     * 
     * // Only select the `partyId`
     * const watchPartyMemberWithPartyIdOnly = await prisma.watchPartyMember.findMany({ select: { partyId: true } })
     * 
     */
    findMany<T extends WatchPartyMemberFindManyArgs>(args?: SelectSubset<T, WatchPartyMemberFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WatchPartyMemberPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a WatchPartyMember.
     * @param {WatchPartyMemberCreateArgs} args - Arguments to create a WatchPartyMember.
     * @example
     * // Create one WatchPartyMember
     * const WatchPartyMember = await prisma.watchPartyMember.create({
     *   data: {
     *     // ... data to create a WatchPartyMember
     *   }
     * })
     * 
     */
    create<T extends WatchPartyMemberCreateArgs>(args: SelectSubset<T, WatchPartyMemberCreateArgs<ExtArgs>>): Prisma__WatchPartyMemberClient<$Result.GetResult<Prisma.$WatchPartyMemberPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many WatchPartyMembers.
     * @param {WatchPartyMemberCreateManyArgs} args - Arguments to create many WatchPartyMembers.
     * @example
     * // Create many WatchPartyMembers
     * const watchPartyMember = await prisma.watchPartyMember.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends WatchPartyMemberCreateManyArgs>(args?: SelectSubset<T, WatchPartyMemberCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many WatchPartyMembers and returns the data saved in the database.
     * @param {WatchPartyMemberCreateManyAndReturnArgs} args - Arguments to create many WatchPartyMembers.
     * @example
     * // Create many WatchPartyMembers
     * const watchPartyMember = await prisma.watchPartyMember.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many WatchPartyMembers and only return the `partyId`
     * const watchPartyMemberWithPartyIdOnly = await prisma.watchPartyMember.createManyAndReturn({
     *   select: { partyId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends WatchPartyMemberCreateManyAndReturnArgs>(args?: SelectSubset<T, WatchPartyMemberCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WatchPartyMemberPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a WatchPartyMember.
     * @param {WatchPartyMemberDeleteArgs} args - Arguments to delete one WatchPartyMember.
     * @example
     * // Delete one WatchPartyMember
     * const WatchPartyMember = await prisma.watchPartyMember.delete({
     *   where: {
     *     // ... filter to delete one WatchPartyMember
     *   }
     * })
     * 
     */
    delete<T extends WatchPartyMemberDeleteArgs>(args: SelectSubset<T, WatchPartyMemberDeleteArgs<ExtArgs>>): Prisma__WatchPartyMemberClient<$Result.GetResult<Prisma.$WatchPartyMemberPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one WatchPartyMember.
     * @param {WatchPartyMemberUpdateArgs} args - Arguments to update one WatchPartyMember.
     * @example
     * // Update one WatchPartyMember
     * const watchPartyMember = await prisma.watchPartyMember.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends WatchPartyMemberUpdateArgs>(args: SelectSubset<T, WatchPartyMemberUpdateArgs<ExtArgs>>): Prisma__WatchPartyMemberClient<$Result.GetResult<Prisma.$WatchPartyMemberPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more WatchPartyMembers.
     * @param {WatchPartyMemberDeleteManyArgs} args - Arguments to filter WatchPartyMembers to delete.
     * @example
     * // Delete a few WatchPartyMembers
     * const { count } = await prisma.watchPartyMember.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends WatchPartyMemberDeleteManyArgs>(args?: SelectSubset<T, WatchPartyMemberDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more WatchPartyMembers.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyMemberUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many WatchPartyMembers
     * const watchPartyMember = await prisma.watchPartyMember.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends WatchPartyMemberUpdateManyArgs>(args: SelectSubset<T, WatchPartyMemberUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more WatchPartyMembers and returns the data updated in the database.
     * @param {WatchPartyMemberUpdateManyAndReturnArgs} args - Arguments to update many WatchPartyMembers.
     * @example
     * // Update many WatchPartyMembers
     * const watchPartyMember = await prisma.watchPartyMember.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more WatchPartyMembers and only return the `partyId`
     * const watchPartyMemberWithPartyIdOnly = await prisma.watchPartyMember.updateManyAndReturn({
     *   select: { partyId: true },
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
    updateManyAndReturn<T extends WatchPartyMemberUpdateManyAndReturnArgs>(args: SelectSubset<T, WatchPartyMemberUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WatchPartyMemberPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one WatchPartyMember.
     * @param {WatchPartyMemberUpsertArgs} args - Arguments to update or create a WatchPartyMember.
     * @example
     * // Update or create a WatchPartyMember
     * const watchPartyMember = await prisma.watchPartyMember.upsert({
     *   create: {
     *     // ... data to create a WatchPartyMember
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the WatchPartyMember we want to update
     *   }
     * })
     */
    upsert<T extends WatchPartyMemberUpsertArgs>(args: SelectSubset<T, WatchPartyMemberUpsertArgs<ExtArgs>>): Prisma__WatchPartyMemberClient<$Result.GetResult<Prisma.$WatchPartyMemberPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of WatchPartyMembers.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyMemberCountArgs} args - Arguments to filter WatchPartyMembers to count.
     * @example
     * // Count the number of WatchPartyMembers
     * const count = await prisma.watchPartyMember.count({
     *   where: {
     *     // ... the filter for the WatchPartyMembers we want to count
     *   }
     * })
    **/
    count<T extends WatchPartyMemberCountArgs>(
      args?: Subset<T, WatchPartyMemberCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], WatchPartyMemberCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a WatchPartyMember.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyMemberAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends WatchPartyMemberAggregateArgs>(args: Subset<T, WatchPartyMemberAggregateArgs>): Prisma.PrismaPromise<GetWatchPartyMemberAggregateType<T>>

    /**
     * Group by WatchPartyMember.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyMemberGroupByArgs} args - Group by arguments.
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
      T extends WatchPartyMemberGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: WatchPartyMemberGroupByArgs['orderBy'] }
        : { orderBy?: WatchPartyMemberGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, WatchPartyMemberGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetWatchPartyMemberGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the WatchPartyMember model
   */
  readonly fields: WatchPartyMemberFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for WatchPartyMember.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__WatchPartyMemberClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    party<T extends WatchPartyDefaultArgs<ExtArgs> = {}>(args?: Subset<T, WatchPartyDefaultArgs<ExtArgs>>): Prisma__WatchPartyClient<$Result.GetResult<Prisma.$WatchPartyPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the WatchPartyMember model
   */
  interface WatchPartyMemberFieldRefs {
    readonly partyId: FieldRef<"WatchPartyMember", 'String'>
    readonly userId: FieldRef<"WatchPartyMember", 'String'>
    readonly joinedAt: FieldRef<"WatchPartyMember", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * WatchPartyMember findUnique
   */
  export type WatchPartyMemberFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyMember
     */
    select?: WatchPartyMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyMember
     */
    omit?: WatchPartyMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyMemberInclude<ExtArgs> | null
    /**
     * Filter, which WatchPartyMember to fetch.
     */
    where: WatchPartyMemberWhereUniqueInput
  }

  /**
   * WatchPartyMember findUniqueOrThrow
   */
  export type WatchPartyMemberFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyMember
     */
    select?: WatchPartyMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyMember
     */
    omit?: WatchPartyMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyMemberInclude<ExtArgs> | null
    /**
     * Filter, which WatchPartyMember to fetch.
     */
    where: WatchPartyMemberWhereUniqueInput
  }

  /**
   * WatchPartyMember findFirst
   */
  export type WatchPartyMemberFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyMember
     */
    select?: WatchPartyMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyMember
     */
    omit?: WatchPartyMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyMemberInclude<ExtArgs> | null
    /**
     * Filter, which WatchPartyMember to fetch.
     */
    where?: WatchPartyMemberWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchPartyMembers to fetch.
     */
    orderBy?: WatchPartyMemberOrderByWithRelationInput | WatchPartyMemberOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for WatchPartyMembers.
     */
    cursor?: WatchPartyMemberWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchPartyMembers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchPartyMembers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of WatchPartyMembers.
     */
    distinct?: WatchPartyMemberScalarFieldEnum | WatchPartyMemberScalarFieldEnum[]
  }

  /**
   * WatchPartyMember findFirstOrThrow
   */
  export type WatchPartyMemberFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyMember
     */
    select?: WatchPartyMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyMember
     */
    omit?: WatchPartyMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyMemberInclude<ExtArgs> | null
    /**
     * Filter, which WatchPartyMember to fetch.
     */
    where?: WatchPartyMemberWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchPartyMembers to fetch.
     */
    orderBy?: WatchPartyMemberOrderByWithRelationInput | WatchPartyMemberOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for WatchPartyMembers.
     */
    cursor?: WatchPartyMemberWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchPartyMembers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchPartyMembers.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of WatchPartyMembers.
     */
    distinct?: WatchPartyMemberScalarFieldEnum | WatchPartyMemberScalarFieldEnum[]
  }

  /**
   * WatchPartyMember findMany
   */
  export type WatchPartyMemberFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyMember
     */
    select?: WatchPartyMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyMember
     */
    omit?: WatchPartyMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyMemberInclude<ExtArgs> | null
    /**
     * Filter, which WatchPartyMembers to fetch.
     */
    where?: WatchPartyMemberWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchPartyMembers to fetch.
     */
    orderBy?: WatchPartyMemberOrderByWithRelationInput | WatchPartyMemberOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing WatchPartyMembers.
     */
    cursor?: WatchPartyMemberWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchPartyMembers from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchPartyMembers.
     */
    skip?: number
    distinct?: WatchPartyMemberScalarFieldEnum | WatchPartyMemberScalarFieldEnum[]
  }

  /**
   * WatchPartyMember create
   */
  export type WatchPartyMemberCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyMember
     */
    select?: WatchPartyMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyMember
     */
    omit?: WatchPartyMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyMemberInclude<ExtArgs> | null
    /**
     * The data needed to create a WatchPartyMember.
     */
    data: XOR<WatchPartyMemberCreateInput, WatchPartyMemberUncheckedCreateInput>
  }

  /**
   * WatchPartyMember createMany
   */
  export type WatchPartyMemberCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many WatchPartyMembers.
     */
    data: WatchPartyMemberCreateManyInput | WatchPartyMemberCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * WatchPartyMember createManyAndReturn
   */
  export type WatchPartyMemberCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyMember
     */
    select?: WatchPartyMemberSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyMember
     */
    omit?: WatchPartyMemberOmit<ExtArgs> | null
    /**
     * The data used to create many WatchPartyMembers.
     */
    data: WatchPartyMemberCreateManyInput | WatchPartyMemberCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyMemberIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * WatchPartyMember update
   */
  export type WatchPartyMemberUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyMember
     */
    select?: WatchPartyMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyMember
     */
    omit?: WatchPartyMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyMemberInclude<ExtArgs> | null
    /**
     * The data needed to update a WatchPartyMember.
     */
    data: XOR<WatchPartyMemberUpdateInput, WatchPartyMemberUncheckedUpdateInput>
    /**
     * Choose, which WatchPartyMember to update.
     */
    where: WatchPartyMemberWhereUniqueInput
  }

  /**
   * WatchPartyMember updateMany
   */
  export type WatchPartyMemberUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update WatchPartyMembers.
     */
    data: XOR<WatchPartyMemberUpdateManyMutationInput, WatchPartyMemberUncheckedUpdateManyInput>
    /**
     * Filter which WatchPartyMembers to update
     */
    where?: WatchPartyMemberWhereInput
    /**
     * Limit how many WatchPartyMembers to update.
     */
    limit?: number
  }

  /**
   * WatchPartyMember updateManyAndReturn
   */
  export type WatchPartyMemberUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyMember
     */
    select?: WatchPartyMemberSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyMember
     */
    omit?: WatchPartyMemberOmit<ExtArgs> | null
    /**
     * The data used to update WatchPartyMembers.
     */
    data: XOR<WatchPartyMemberUpdateManyMutationInput, WatchPartyMemberUncheckedUpdateManyInput>
    /**
     * Filter which WatchPartyMembers to update
     */
    where?: WatchPartyMemberWhereInput
    /**
     * Limit how many WatchPartyMembers to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyMemberIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * WatchPartyMember upsert
   */
  export type WatchPartyMemberUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyMember
     */
    select?: WatchPartyMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyMember
     */
    omit?: WatchPartyMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyMemberInclude<ExtArgs> | null
    /**
     * The filter to search for the WatchPartyMember to update in case it exists.
     */
    where: WatchPartyMemberWhereUniqueInput
    /**
     * In case the WatchPartyMember found by the `where` argument doesn't exist, create a new WatchPartyMember with this data.
     */
    create: XOR<WatchPartyMemberCreateInput, WatchPartyMemberUncheckedCreateInput>
    /**
     * In case the WatchPartyMember was found with the provided `where` argument, update it with this data.
     */
    update: XOR<WatchPartyMemberUpdateInput, WatchPartyMemberUncheckedUpdateInput>
  }

  /**
   * WatchPartyMember delete
   */
  export type WatchPartyMemberDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyMember
     */
    select?: WatchPartyMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyMember
     */
    omit?: WatchPartyMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyMemberInclude<ExtArgs> | null
    /**
     * Filter which WatchPartyMember to delete.
     */
    where: WatchPartyMemberWhereUniqueInput
  }

  /**
   * WatchPartyMember deleteMany
   */
  export type WatchPartyMemberDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which WatchPartyMembers to delete
     */
    where?: WatchPartyMemberWhereInput
    /**
     * Limit how many WatchPartyMembers to delete.
     */
    limit?: number
  }

  /**
   * WatchPartyMember without action
   */
  export type WatchPartyMemberDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyMember
     */
    select?: WatchPartyMemberSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyMember
     */
    omit?: WatchPartyMemberOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyMemberInclude<ExtArgs> | null
  }


  /**
   * Model WatchPartyChat
   */

  export type AggregateWatchPartyChat = {
    _count: WatchPartyChatCountAggregateOutputType | null
    _min: WatchPartyChatMinAggregateOutputType | null
    _max: WatchPartyChatMaxAggregateOutputType | null
  }

  export type WatchPartyChatMinAggregateOutputType = {
    id: string | null
    partyId: string | null
    senderId: string | null
    body: string | null
    idempotencyKey: string | null
    createdAt: Date | null
  }

  export type WatchPartyChatMaxAggregateOutputType = {
    id: string | null
    partyId: string | null
    senderId: string | null
    body: string | null
    idempotencyKey: string | null
    createdAt: Date | null
  }

  export type WatchPartyChatCountAggregateOutputType = {
    id: number
    partyId: number
    senderId: number
    body: number
    idempotencyKey: number
    createdAt: number
    _all: number
  }


  export type WatchPartyChatMinAggregateInputType = {
    id?: true
    partyId?: true
    senderId?: true
    body?: true
    idempotencyKey?: true
    createdAt?: true
  }

  export type WatchPartyChatMaxAggregateInputType = {
    id?: true
    partyId?: true
    senderId?: true
    body?: true
    idempotencyKey?: true
    createdAt?: true
  }

  export type WatchPartyChatCountAggregateInputType = {
    id?: true
    partyId?: true
    senderId?: true
    body?: true
    idempotencyKey?: true
    createdAt?: true
    _all?: true
  }

  export type WatchPartyChatAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which WatchPartyChat to aggregate.
     */
    where?: WatchPartyChatWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchPartyChats to fetch.
     */
    orderBy?: WatchPartyChatOrderByWithRelationInput | WatchPartyChatOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: WatchPartyChatWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchPartyChats from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchPartyChats.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned WatchPartyChats
    **/
    _count?: true | WatchPartyChatCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: WatchPartyChatMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: WatchPartyChatMaxAggregateInputType
  }

  export type GetWatchPartyChatAggregateType<T extends WatchPartyChatAggregateArgs> = {
        [P in keyof T & keyof AggregateWatchPartyChat]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateWatchPartyChat[P]>
      : GetScalarType<T[P], AggregateWatchPartyChat[P]>
  }




  export type WatchPartyChatGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: WatchPartyChatWhereInput
    orderBy?: WatchPartyChatOrderByWithAggregationInput | WatchPartyChatOrderByWithAggregationInput[]
    by: WatchPartyChatScalarFieldEnum[] | WatchPartyChatScalarFieldEnum
    having?: WatchPartyChatScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: WatchPartyChatCountAggregateInputType | true
    _min?: WatchPartyChatMinAggregateInputType
    _max?: WatchPartyChatMaxAggregateInputType
  }

  export type WatchPartyChatGroupByOutputType = {
    id: string
    partyId: string
    senderId: string
    body: string
    idempotencyKey: string
    createdAt: Date
    _count: WatchPartyChatCountAggregateOutputType | null
    _min: WatchPartyChatMinAggregateOutputType | null
    _max: WatchPartyChatMaxAggregateOutputType | null
  }

  type GetWatchPartyChatGroupByPayload<T extends WatchPartyChatGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<WatchPartyChatGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof WatchPartyChatGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], WatchPartyChatGroupByOutputType[P]>
            : GetScalarType<T[P], WatchPartyChatGroupByOutputType[P]>
        }
      >
    >


  export type WatchPartyChatSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    partyId?: boolean
    senderId?: boolean
    body?: boolean
    idempotencyKey?: boolean
    createdAt?: boolean
    party?: boolean | WatchPartyDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["watchPartyChat"]>

  export type WatchPartyChatSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    partyId?: boolean
    senderId?: boolean
    body?: boolean
    idempotencyKey?: boolean
    createdAt?: boolean
    party?: boolean | WatchPartyDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["watchPartyChat"]>

  export type WatchPartyChatSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    partyId?: boolean
    senderId?: boolean
    body?: boolean
    idempotencyKey?: boolean
    createdAt?: boolean
    party?: boolean | WatchPartyDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["watchPartyChat"]>

  export type WatchPartyChatSelectScalar = {
    id?: boolean
    partyId?: boolean
    senderId?: boolean
    body?: boolean
    idempotencyKey?: boolean
    createdAt?: boolean
  }

  export type WatchPartyChatOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "partyId" | "senderId" | "body" | "idempotencyKey" | "createdAt", ExtArgs["result"]["watchPartyChat"]>
  export type WatchPartyChatInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    party?: boolean | WatchPartyDefaultArgs<ExtArgs>
  }
  export type WatchPartyChatIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    party?: boolean | WatchPartyDefaultArgs<ExtArgs>
  }
  export type WatchPartyChatIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    party?: boolean | WatchPartyDefaultArgs<ExtArgs>
  }

  export type $WatchPartyChatPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "WatchPartyChat"
    objects: {
      party: Prisma.$WatchPartyPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      partyId: string
      senderId: string
      body: string
      idempotencyKey: string
      createdAt: Date
    }, ExtArgs["result"]["watchPartyChat"]>
    composites: {}
  }

  type WatchPartyChatGetPayload<S extends boolean | null | undefined | WatchPartyChatDefaultArgs> = $Result.GetResult<Prisma.$WatchPartyChatPayload, S>

  type WatchPartyChatCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<WatchPartyChatFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: WatchPartyChatCountAggregateInputType | true
    }

  export interface WatchPartyChatDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['WatchPartyChat'], meta: { name: 'WatchPartyChat' } }
    /**
     * Find zero or one WatchPartyChat that matches the filter.
     * @param {WatchPartyChatFindUniqueArgs} args - Arguments to find a WatchPartyChat
     * @example
     * // Get one WatchPartyChat
     * const watchPartyChat = await prisma.watchPartyChat.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends WatchPartyChatFindUniqueArgs>(args: SelectSubset<T, WatchPartyChatFindUniqueArgs<ExtArgs>>): Prisma__WatchPartyChatClient<$Result.GetResult<Prisma.$WatchPartyChatPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one WatchPartyChat that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {WatchPartyChatFindUniqueOrThrowArgs} args - Arguments to find a WatchPartyChat
     * @example
     * // Get one WatchPartyChat
     * const watchPartyChat = await prisma.watchPartyChat.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends WatchPartyChatFindUniqueOrThrowArgs>(args: SelectSubset<T, WatchPartyChatFindUniqueOrThrowArgs<ExtArgs>>): Prisma__WatchPartyChatClient<$Result.GetResult<Prisma.$WatchPartyChatPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first WatchPartyChat that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyChatFindFirstArgs} args - Arguments to find a WatchPartyChat
     * @example
     * // Get one WatchPartyChat
     * const watchPartyChat = await prisma.watchPartyChat.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends WatchPartyChatFindFirstArgs>(args?: SelectSubset<T, WatchPartyChatFindFirstArgs<ExtArgs>>): Prisma__WatchPartyChatClient<$Result.GetResult<Prisma.$WatchPartyChatPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first WatchPartyChat that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyChatFindFirstOrThrowArgs} args - Arguments to find a WatchPartyChat
     * @example
     * // Get one WatchPartyChat
     * const watchPartyChat = await prisma.watchPartyChat.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends WatchPartyChatFindFirstOrThrowArgs>(args?: SelectSubset<T, WatchPartyChatFindFirstOrThrowArgs<ExtArgs>>): Prisma__WatchPartyChatClient<$Result.GetResult<Prisma.$WatchPartyChatPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more WatchPartyChats that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyChatFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all WatchPartyChats
     * const watchPartyChats = await prisma.watchPartyChat.findMany()
     * 
     * // Get first 10 WatchPartyChats
     * const watchPartyChats = await prisma.watchPartyChat.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const watchPartyChatWithIdOnly = await prisma.watchPartyChat.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends WatchPartyChatFindManyArgs>(args?: SelectSubset<T, WatchPartyChatFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WatchPartyChatPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a WatchPartyChat.
     * @param {WatchPartyChatCreateArgs} args - Arguments to create a WatchPartyChat.
     * @example
     * // Create one WatchPartyChat
     * const WatchPartyChat = await prisma.watchPartyChat.create({
     *   data: {
     *     // ... data to create a WatchPartyChat
     *   }
     * })
     * 
     */
    create<T extends WatchPartyChatCreateArgs>(args: SelectSubset<T, WatchPartyChatCreateArgs<ExtArgs>>): Prisma__WatchPartyChatClient<$Result.GetResult<Prisma.$WatchPartyChatPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many WatchPartyChats.
     * @param {WatchPartyChatCreateManyArgs} args - Arguments to create many WatchPartyChats.
     * @example
     * // Create many WatchPartyChats
     * const watchPartyChat = await prisma.watchPartyChat.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends WatchPartyChatCreateManyArgs>(args?: SelectSubset<T, WatchPartyChatCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many WatchPartyChats and returns the data saved in the database.
     * @param {WatchPartyChatCreateManyAndReturnArgs} args - Arguments to create many WatchPartyChats.
     * @example
     * // Create many WatchPartyChats
     * const watchPartyChat = await prisma.watchPartyChat.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many WatchPartyChats and only return the `id`
     * const watchPartyChatWithIdOnly = await prisma.watchPartyChat.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends WatchPartyChatCreateManyAndReturnArgs>(args?: SelectSubset<T, WatchPartyChatCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WatchPartyChatPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a WatchPartyChat.
     * @param {WatchPartyChatDeleteArgs} args - Arguments to delete one WatchPartyChat.
     * @example
     * // Delete one WatchPartyChat
     * const WatchPartyChat = await prisma.watchPartyChat.delete({
     *   where: {
     *     // ... filter to delete one WatchPartyChat
     *   }
     * })
     * 
     */
    delete<T extends WatchPartyChatDeleteArgs>(args: SelectSubset<T, WatchPartyChatDeleteArgs<ExtArgs>>): Prisma__WatchPartyChatClient<$Result.GetResult<Prisma.$WatchPartyChatPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one WatchPartyChat.
     * @param {WatchPartyChatUpdateArgs} args - Arguments to update one WatchPartyChat.
     * @example
     * // Update one WatchPartyChat
     * const watchPartyChat = await prisma.watchPartyChat.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends WatchPartyChatUpdateArgs>(args: SelectSubset<T, WatchPartyChatUpdateArgs<ExtArgs>>): Prisma__WatchPartyChatClient<$Result.GetResult<Prisma.$WatchPartyChatPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more WatchPartyChats.
     * @param {WatchPartyChatDeleteManyArgs} args - Arguments to filter WatchPartyChats to delete.
     * @example
     * // Delete a few WatchPartyChats
     * const { count } = await prisma.watchPartyChat.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends WatchPartyChatDeleteManyArgs>(args?: SelectSubset<T, WatchPartyChatDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more WatchPartyChats.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyChatUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many WatchPartyChats
     * const watchPartyChat = await prisma.watchPartyChat.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends WatchPartyChatUpdateManyArgs>(args: SelectSubset<T, WatchPartyChatUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more WatchPartyChats and returns the data updated in the database.
     * @param {WatchPartyChatUpdateManyAndReturnArgs} args - Arguments to update many WatchPartyChats.
     * @example
     * // Update many WatchPartyChats
     * const watchPartyChat = await prisma.watchPartyChat.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more WatchPartyChats and only return the `id`
     * const watchPartyChatWithIdOnly = await prisma.watchPartyChat.updateManyAndReturn({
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
    updateManyAndReturn<T extends WatchPartyChatUpdateManyAndReturnArgs>(args: SelectSubset<T, WatchPartyChatUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WatchPartyChatPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one WatchPartyChat.
     * @param {WatchPartyChatUpsertArgs} args - Arguments to update or create a WatchPartyChat.
     * @example
     * // Update or create a WatchPartyChat
     * const watchPartyChat = await prisma.watchPartyChat.upsert({
     *   create: {
     *     // ... data to create a WatchPartyChat
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the WatchPartyChat we want to update
     *   }
     * })
     */
    upsert<T extends WatchPartyChatUpsertArgs>(args: SelectSubset<T, WatchPartyChatUpsertArgs<ExtArgs>>): Prisma__WatchPartyChatClient<$Result.GetResult<Prisma.$WatchPartyChatPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of WatchPartyChats.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyChatCountArgs} args - Arguments to filter WatchPartyChats to count.
     * @example
     * // Count the number of WatchPartyChats
     * const count = await prisma.watchPartyChat.count({
     *   where: {
     *     // ... the filter for the WatchPartyChats we want to count
     *   }
     * })
    **/
    count<T extends WatchPartyChatCountArgs>(
      args?: Subset<T, WatchPartyChatCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], WatchPartyChatCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a WatchPartyChat.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyChatAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends WatchPartyChatAggregateArgs>(args: Subset<T, WatchPartyChatAggregateArgs>): Prisma.PrismaPromise<GetWatchPartyChatAggregateType<T>>

    /**
     * Group by WatchPartyChat.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchPartyChatGroupByArgs} args - Group by arguments.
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
      T extends WatchPartyChatGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: WatchPartyChatGroupByArgs['orderBy'] }
        : { orderBy?: WatchPartyChatGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, WatchPartyChatGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetWatchPartyChatGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the WatchPartyChat model
   */
  readonly fields: WatchPartyChatFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for WatchPartyChat.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__WatchPartyChatClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    party<T extends WatchPartyDefaultArgs<ExtArgs> = {}>(args?: Subset<T, WatchPartyDefaultArgs<ExtArgs>>): Prisma__WatchPartyClient<$Result.GetResult<Prisma.$WatchPartyPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the WatchPartyChat model
   */
  interface WatchPartyChatFieldRefs {
    readonly id: FieldRef<"WatchPartyChat", 'String'>
    readonly partyId: FieldRef<"WatchPartyChat", 'String'>
    readonly senderId: FieldRef<"WatchPartyChat", 'String'>
    readonly body: FieldRef<"WatchPartyChat", 'String'>
    readonly idempotencyKey: FieldRef<"WatchPartyChat", 'String'>
    readonly createdAt: FieldRef<"WatchPartyChat", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * WatchPartyChat findUnique
   */
  export type WatchPartyChatFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyChat
     */
    select?: WatchPartyChatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyChat
     */
    omit?: WatchPartyChatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyChatInclude<ExtArgs> | null
    /**
     * Filter, which WatchPartyChat to fetch.
     */
    where: WatchPartyChatWhereUniqueInput
  }

  /**
   * WatchPartyChat findUniqueOrThrow
   */
  export type WatchPartyChatFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyChat
     */
    select?: WatchPartyChatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyChat
     */
    omit?: WatchPartyChatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyChatInclude<ExtArgs> | null
    /**
     * Filter, which WatchPartyChat to fetch.
     */
    where: WatchPartyChatWhereUniqueInput
  }

  /**
   * WatchPartyChat findFirst
   */
  export type WatchPartyChatFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyChat
     */
    select?: WatchPartyChatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyChat
     */
    omit?: WatchPartyChatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyChatInclude<ExtArgs> | null
    /**
     * Filter, which WatchPartyChat to fetch.
     */
    where?: WatchPartyChatWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchPartyChats to fetch.
     */
    orderBy?: WatchPartyChatOrderByWithRelationInput | WatchPartyChatOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for WatchPartyChats.
     */
    cursor?: WatchPartyChatWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchPartyChats from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchPartyChats.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of WatchPartyChats.
     */
    distinct?: WatchPartyChatScalarFieldEnum | WatchPartyChatScalarFieldEnum[]
  }

  /**
   * WatchPartyChat findFirstOrThrow
   */
  export type WatchPartyChatFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyChat
     */
    select?: WatchPartyChatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyChat
     */
    omit?: WatchPartyChatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyChatInclude<ExtArgs> | null
    /**
     * Filter, which WatchPartyChat to fetch.
     */
    where?: WatchPartyChatWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchPartyChats to fetch.
     */
    orderBy?: WatchPartyChatOrderByWithRelationInput | WatchPartyChatOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for WatchPartyChats.
     */
    cursor?: WatchPartyChatWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchPartyChats from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchPartyChats.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of WatchPartyChats.
     */
    distinct?: WatchPartyChatScalarFieldEnum | WatchPartyChatScalarFieldEnum[]
  }

  /**
   * WatchPartyChat findMany
   */
  export type WatchPartyChatFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyChat
     */
    select?: WatchPartyChatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyChat
     */
    omit?: WatchPartyChatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyChatInclude<ExtArgs> | null
    /**
     * Filter, which WatchPartyChats to fetch.
     */
    where?: WatchPartyChatWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchPartyChats to fetch.
     */
    orderBy?: WatchPartyChatOrderByWithRelationInput | WatchPartyChatOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing WatchPartyChats.
     */
    cursor?: WatchPartyChatWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchPartyChats from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchPartyChats.
     */
    skip?: number
    distinct?: WatchPartyChatScalarFieldEnum | WatchPartyChatScalarFieldEnum[]
  }

  /**
   * WatchPartyChat create
   */
  export type WatchPartyChatCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyChat
     */
    select?: WatchPartyChatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyChat
     */
    omit?: WatchPartyChatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyChatInclude<ExtArgs> | null
    /**
     * The data needed to create a WatchPartyChat.
     */
    data: XOR<WatchPartyChatCreateInput, WatchPartyChatUncheckedCreateInput>
  }

  /**
   * WatchPartyChat createMany
   */
  export type WatchPartyChatCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many WatchPartyChats.
     */
    data: WatchPartyChatCreateManyInput | WatchPartyChatCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * WatchPartyChat createManyAndReturn
   */
  export type WatchPartyChatCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyChat
     */
    select?: WatchPartyChatSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyChat
     */
    omit?: WatchPartyChatOmit<ExtArgs> | null
    /**
     * The data used to create many WatchPartyChats.
     */
    data: WatchPartyChatCreateManyInput | WatchPartyChatCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyChatIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * WatchPartyChat update
   */
  export type WatchPartyChatUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyChat
     */
    select?: WatchPartyChatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyChat
     */
    omit?: WatchPartyChatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyChatInclude<ExtArgs> | null
    /**
     * The data needed to update a WatchPartyChat.
     */
    data: XOR<WatchPartyChatUpdateInput, WatchPartyChatUncheckedUpdateInput>
    /**
     * Choose, which WatchPartyChat to update.
     */
    where: WatchPartyChatWhereUniqueInput
  }

  /**
   * WatchPartyChat updateMany
   */
  export type WatchPartyChatUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update WatchPartyChats.
     */
    data: XOR<WatchPartyChatUpdateManyMutationInput, WatchPartyChatUncheckedUpdateManyInput>
    /**
     * Filter which WatchPartyChats to update
     */
    where?: WatchPartyChatWhereInput
    /**
     * Limit how many WatchPartyChats to update.
     */
    limit?: number
  }

  /**
   * WatchPartyChat updateManyAndReturn
   */
  export type WatchPartyChatUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyChat
     */
    select?: WatchPartyChatSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyChat
     */
    omit?: WatchPartyChatOmit<ExtArgs> | null
    /**
     * The data used to update WatchPartyChats.
     */
    data: XOR<WatchPartyChatUpdateManyMutationInput, WatchPartyChatUncheckedUpdateManyInput>
    /**
     * Filter which WatchPartyChats to update
     */
    where?: WatchPartyChatWhereInput
    /**
     * Limit how many WatchPartyChats to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyChatIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * WatchPartyChat upsert
   */
  export type WatchPartyChatUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyChat
     */
    select?: WatchPartyChatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyChat
     */
    omit?: WatchPartyChatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyChatInclude<ExtArgs> | null
    /**
     * The filter to search for the WatchPartyChat to update in case it exists.
     */
    where: WatchPartyChatWhereUniqueInput
    /**
     * In case the WatchPartyChat found by the `where` argument doesn't exist, create a new WatchPartyChat with this data.
     */
    create: XOR<WatchPartyChatCreateInput, WatchPartyChatUncheckedCreateInput>
    /**
     * In case the WatchPartyChat was found with the provided `where` argument, update it with this data.
     */
    update: XOR<WatchPartyChatUpdateInput, WatchPartyChatUncheckedUpdateInput>
  }

  /**
   * WatchPartyChat delete
   */
  export type WatchPartyChatDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyChat
     */
    select?: WatchPartyChatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyChat
     */
    omit?: WatchPartyChatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyChatInclude<ExtArgs> | null
    /**
     * Filter which WatchPartyChat to delete.
     */
    where: WatchPartyChatWhereUniqueInput
  }

  /**
   * WatchPartyChat deleteMany
   */
  export type WatchPartyChatDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which WatchPartyChats to delete
     */
    where?: WatchPartyChatWhereInput
    /**
     * Limit how many WatchPartyChats to delete.
     */
    limit?: number
  }

  /**
   * WatchPartyChat without action
   */
  export type WatchPartyChatDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchPartyChat
     */
    select?: WatchPartyChatSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchPartyChat
     */
    omit?: WatchPartyChatOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: WatchPartyChatInclude<ExtArgs> | null
  }


  /**
   * Model WatchOperation
   */

  export type AggregateWatchOperation = {
    _count: WatchOperationCountAggregateOutputType | null
    _min: WatchOperationMinAggregateOutputType | null
    _max: WatchOperationMaxAggregateOutputType | null
  }

  export type WatchOperationMinAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    partyId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type WatchOperationMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    partyId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type WatchOperationCountAggregateOutputType = {
    id: number
    userId: number
    idempotencyKey: number
    partyId: number
    action: number
    createdAt: number
    _all: number
  }


  export type WatchOperationMinAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    partyId?: true
    action?: true
    createdAt?: true
  }

  export type WatchOperationMaxAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    partyId?: true
    action?: true
    createdAt?: true
  }

  export type WatchOperationCountAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    partyId?: true
    action?: true
    createdAt?: true
    _all?: true
  }

  export type WatchOperationAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which WatchOperation to aggregate.
     */
    where?: WatchOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchOperations to fetch.
     */
    orderBy?: WatchOperationOrderByWithRelationInput | WatchOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: WatchOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned WatchOperations
    **/
    _count?: true | WatchOperationCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: WatchOperationMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: WatchOperationMaxAggregateInputType
  }

  export type GetWatchOperationAggregateType<T extends WatchOperationAggregateArgs> = {
        [P in keyof T & keyof AggregateWatchOperation]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateWatchOperation[P]>
      : GetScalarType<T[P], AggregateWatchOperation[P]>
  }




  export type WatchOperationGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: WatchOperationWhereInput
    orderBy?: WatchOperationOrderByWithAggregationInput | WatchOperationOrderByWithAggregationInput[]
    by: WatchOperationScalarFieldEnum[] | WatchOperationScalarFieldEnum
    having?: WatchOperationScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: WatchOperationCountAggregateInputType | true
    _min?: WatchOperationMinAggregateInputType
    _max?: WatchOperationMaxAggregateInputType
  }

  export type WatchOperationGroupByOutputType = {
    id: string
    userId: string
    idempotencyKey: string
    partyId: string
    action: string
    createdAt: Date
    _count: WatchOperationCountAggregateOutputType | null
    _min: WatchOperationMinAggregateOutputType | null
    _max: WatchOperationMaxAggregateOutputType | null
  }

  type GetWatchOperationGroupByPayload<T extends WatchOperationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<WatchOperationGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof WatchOperationGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], WatchOperationGroupByOutputType[P]>
            : GetScalarType<T[P], WatchOperationGroupByOutputType[P]>
        }
      >
    >


  export type WatchOperationSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    partyId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["watchOperation"]>

  export type WatchOperationSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    partyId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["watchOperation"]>

  export type WatchOperationSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    partyId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["watchOperation"]>

  export type WatchOperationSelectScalar = {
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    partyId?: boolean
    action?: boolean
    createdAt?: boolean
  }

  export type WatchOperationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "idempotencyKey" | "partyId" | "action" | "createdAt", ExtArgs["result"]["watchOperation"]>

  export type $WatchOperationPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "WatchOperation"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      idempotencyKey: string
      partyId: string
      action: string
      createdAt: Date
    }, ExtArgs["result"]["watchOperation"]>
    composites: {}
  }

  type WatchOperationGetPayload<S extends boolean | null | undefined | WatchOperationDefaultArgs> = $Result.GetResult<Prisma.$WatchOperationPayload, S>

  type WatchOperationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<WatchOperationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: WatchOperationCountAggregateInputType | true
    }

  export interface WatchOperationDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['WatchOperation'], meta: { name: 'WatchOperation' } }
    /**
     * Find zero or one WatchOperation that matches the filter.
     * @param {WatchOperationFindUniqueArgs} args - Arguments to find a WatchOperation
     * @example
     * // Get one WatchOperation
     * const watchOperation = await prisma.watchOperation.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends WatchOperationFindUniqueArgs>(args: SelectSubset<T, WatchOperationFindUniqueArgs<ExtArgs>>): Prisma__WatchOperationClient<$Result.GetResult<Prisma.$WatchOperationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one WatchOperation that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {WatchOperationFindUniqueOrThrowArgs} args - Arguments to find a WatchOperation
     * @example
     * // Get one WatchOperation
     * const watchOperation = await prisma.watchOperation.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends WatchOperationFindUniqueOrThrowArgs>(args: SelectSubset<T, WatchOperationFindUniqueOrThrowArgs<ExtArgs>>): Prisma__WatchOperationClient<$Result.GetResult<Prisma.$WatchOperationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first WatchOperation that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchOperationFindFirstArgs} args - Arguments to find a WatchOperation
     * @example
     * // Get one WatchOperation
     * const watchOperation = await prisma.watchOperation.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends WatchOperationFindFirstArgs>(args?: SelectSubset<T, WatchOperationFindFirstArgs<ExtArgs>>): Prisma__WatchOperationClient<$Result.GetResult<Prisma.$WatchOperationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first WatchOperation that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchOperationFindFirstOrThrowArgs} args - Arguments to find a WatchOperation
     * @example
     * // Get one WatchOperation
     * const watchOperation = await prisma.watchOperation.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends WatchOperationFindFirstOrThrowArgs>(args?: SelectSubset<T, WatchOperationFindFirstOrThrowArgs<ExtArgs>>): Prisma__WatchOperationClient<$Result.GetResult<Prisma.$WatchOperationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more WatchOperations that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchOperationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all WatchOperations
     * const watchOperations = await prisma.watchOperation.findMany()
     * 
     * // Get first 10 WatchOperations
     * const watchOperations = await prisma.watchOperation.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const watchOperationWithIdOnly = await prisma.watchOperation.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends WatchOperationFindManyArgs>(args?: SelectSubset<T, WatchOperationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WatchOperationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a WatchOperation.
     * @param {WatchOperationCreateArgs} args - Arguments to create a WatchOperation.
     * @example
     * // Create one WatchOperation
     * const WatchOperation = await prisma.watchOperation.create({
     *   data: {
     *     // ... data to create a WatchOperation
     *   }
     * })
     * 
     */
    create<T extends WatchOperationCreateArgs>(args: SelectSubset<T, WatchOperationCreateArgs<ExtArgs>>): Prisma__WatchOperationClient<$Result.GetResult<Prisma.$WatchOperationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many WatchOperations.
     * @param {WatchOperationCreateManyArgs} args - Arguments to create many WatchOperations.
     * @example
     * // Create many WatchOperations
     * const watchOperation = await prisma.watchOperation.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends WatchOperationCreateManyArgs>(args?: SelectSubset<T, WatchOperationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many WatchOperations and returns the data saved in the database.
     * @param {WatchOperationCreateManyAndReturnArgs} args - Arguments to create many WatchOperations.
     * @example
     * // Create many WatchOperations
     * const watchOperation = await prisma.watchOperation.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many WatchOperations and only return the `id`
     * const watchOperationWithIdOnly = await prisma.watchOperation.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends WatchOperationCreateManyAndReturnArgs>(args?: SelectSubset<T, WatchOperationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WatchOperationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a WatchOperation.
     * @param {WatchOperationDeleteArgs} args - Arguments to delete one WatchOperation.
     * @example
     * // Delete one WatchOperation
     * const WatchOperation = await prisma.watchOperation.delete({
     *   where: {
     *     // ... filter to delete one WatchOperation
     *   }
     * })
     * 
     */
    delete<T extends WatchOperationDeleteArgs>(args: SelectSubset<T, WatchOperationDeleteArgs<ExtArgs>>): Prisma__WatchOperationClient<$Result.GetResult<Prisma.$WatchOperationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one WatchOperation.
     * @param {WatchOperationUpdateArgs} args - Arguments to update one WatchOperation.
     * @example
     * // Update one WatchOperation
     * const watchOperation = await prisma.watchOperation.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends WatchOperationUpdateArgs>(args: SelectSubset<T, WatchOperationUpdateArgs<ExtArgs>>): Prisma__WatchOperationClient<$Result.GetResult<Prisma.$WatchOperationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more WatchOperations.
     * @param {WatchOperationDeleteManyArgs} args - Arguments to filter WatchOperations to delete.
     * @example
     * // Delete a few WatchOperations
     * const { count } = await prisma.watchOperation.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends WatchOperationDeleteManyArgs>(args?: SelectSubset<T, WatchOperationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more WatchOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchOperationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many WatchOperations
     * const watchOperation = await prisma.watchOperation.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends WatchOperationUpdateManyArgs>(args: SelectSubset<T, WatchOperationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more WatchOperations and returns the data updated in the database.
     * @param {WatchOperationUpdateManyAndReturnArgs} args - Arguments to update many WatchOperations.
     * @example
     * // Update many WatchOperations
     * const watchOperation = await prisma.watchOperation.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more WatchOperations and only return the `id`
     * const watchOperationWithIdOnly = await prisma.watchOperation.updateManyAndReturn({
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
    updateManyAndReturn<T extends WatchOperationUpdateManyAndReturnArgs>(args: SelectSubset<T, WatchOperationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$WatchOperationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one WatchOperation.
     * @param {WatchOperationUpsertArgs} args - Arguments to update or create a WatchOperation.
     * @example
     * // Update or create a WatchOperation
     * const watchOperation = await prisma.watchOperation.upsert({
     *   create: {
     *     // ... data to create a WatchOperation
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the WatchOperation we want to update
     *   }
     * })
     */
    upsert<T extends WatchOperationUpsertArgs>(args: SelectSubset<T, WatchOperationUpsertArgs<ExtArgs>>): Prisma__WatchOperationClient<$Result.GetResult<Prisma.$WatchOperationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of WatchOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchOperationCountArgs} args - Arguments to filter WatchOperations to count.
     * @example
     * // Count the number of WatchOperations
     * const count = await prisma.watchOperation.count({
     *   where: {
     *     // ... the filter for the WatchOperations we want to count
     *   }
     * })
    **/
    count<T extends WatchOperationCountArgs>(
      args?: Subset<T, WatchOperationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], WatchOperationCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a WatchOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchOperationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends WatchOperationAggregateArgs>(args: Subset<T, WatchOperationAggregateArgs>): Prisma.PrismaPromise<GetWatchOperationAggregateType<T>>

    /**
     * Group by WatchOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {WatchOperationGroupByArgs} args - Group by arguments.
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
      T extends WatchOperationGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: WatchOperationGroupByArgs['orderBy'] }
        : { orderBy?: WatchOperationGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, WatchOperationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetWatchOperationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the WatchOperation model
   */
  readonly fields: WatchOperationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for WatchOperation.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__WatchOperationClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the WatchOperation model
   */
  interface WatchOperationFieldRefs {
    readonly id: FieldRef<"WatchOperation", 'String'>
    readonly userId: FieldRef<"WatchOperation", 'String'>
    readonly idempotencyKey: FieldRef<"WatchOperation", 'String'>
    readonly partyId: FieldRef<"WatchOperation", 'String'>
    readonly action: FieldRef<"WatchOperation", 'String'>
    readonly createdAt: FieldRef<"WatchOperation", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * WatchOperation findUnique
   */
  export type WatchOperationFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchOperation
     */
    select?: WatchOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchOperation
     */
    omit?: WatchOperationOmit<ExtArgs> | null
    /**
     * Filter, which WatchOperation to fetch.
     */
    where: WatchOperationWhereUniqueInput
  }

  /**
   * WatchOperation findUniqueOrThrow
   */
  export type WatchOperationFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchOperation
     */
    select?: WatchOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchOperation
     */
    omit?: WatchOperationOmit<ExtArgs> | null
    /**
     * Filter, which WatchOperation to fetch.
     */
    where: WatchOperationWhereUniqueInput
  }

  /**
   * WatchOperation findFirst
   */
  export type WatchOperationFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchOperation
     */
    select?: WatchOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchOperation
     */
    omit?: WatchOperationOmit<ExtArgs> | null
    /**
     * Filter, which WatchOperation to fetch.
     */
    where?: WatchOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchOperations to fetch.
     */
    orderBy?: WatchOperationOrderByWithRelationInput | WatchOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for WatchOperations.
     */
    cursor?: WatchOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of WatchOperations.
     */
    distinct?: WatchOperationScalarFieldEnum | WatchOperationScalarFieldEnum[]
  }

  /**
   * WatchOperation findFirstOrThrow
   */
  export type WatchOperationFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchOperation
     */
    select?: WatchOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchOperation
     */
    omit?: WatchOperationOmit<ExtArgs> | null
    /**
     * Filter, which WatchOperation to fetch.
     */
    where?: WatchOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchOperations to fetch.
     */
    orderBy?: WatchOperationOrderByWithRelationInput | WatchOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for WatchOperations.
     */
    cursor?: WatchOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of WatchOperations.
     */
    distinct?: WatchOperationScalarFieldEnum | WatchOperationScalarFieldEnum[]
  }

  /**
   * WatchOperation findMany
   */
  export type WatchOperationFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchOperation
     */
    select?: WatchOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchOperation
     */
    omit?: WatchOperationOmit<ExtArgs> | null
    /**
     * Filter, which WatchOperations to fetch.
     */
    where?: WatchOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of WatchOperations to fetch.
     */
    orderBy?: WatchOperationOrderByWithRelationInput | WatchOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing WatchOperations.
     */
    cursor?: WatchOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` WatchOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` WatchOperations.
     */
    skip?: number
    distinct?: WatchOperationScalarFieldEnum | WatchOperationScalarFieldEnum[]
  }

  /**
   * WatchOperation create
   */
  export type WatchOperationCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchOperation
     */
    select?: WatchOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchOperation
     */
    omit?: WatchOperationOmit<ExtArgs> | null
    /**
     * The data needed to create a WatchOperation.
     */
    data: XOR<WatchOperationCreateInput, WatchOperationUncheckedCreateInput>
  }

  /**
   * WatchOperation createMany
   */
  export type WatchOperationCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many WatchOperations.
     */
    data: WatchOperationCreateManyInput | WatchOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * WatchOperation createManyAndReturn
   */
  export type WatchOperationCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchOperation
     */
    select?: WatchOperationSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the WatchOperation
     */
    omit?: WatchOperationOmit<ExtArgs> | null
    /**
     * The data used to create many WatchOperations.
     */
    data: WatchOperationCreateManyInput | WatchOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * WatchOperation update
   */
  export type WatchOperationUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchOperation
     */
    select?: WatchOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchOperation
     */
    omit?: WatchOperationOmit<ExtArgs> | null
    /**
     * The data needed to update a WatchOperation.
     */
    data: XOR<WatchOperationUpdateInput, WatchOperationUncheckedUpdateInput>
    /**
     * Choose, which WatchOperation to update.
     */
    where: WatchOperationWhereUniqueInput
  }

  /**
   * WatchOperation updateMany
   */
  export type WatchOperationUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update WatchOperations.
     */
    data: XOR<WatchOperationUpdateManyMutationInput, WatchOperationUncheckedUpdateManyInput>
    /**
     * Filter which WatchOperations to update
     */
    where?: WatchOperationWhereInput
    /**
     * Limit how many WatchOperations to update.
     */
    limit?: number
  }

  /**
   * WatchOperation updateManyAndReturn
   */
  export type WatchOperationUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchOperation
     */
    select?: WatchOperationSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the WatchOperation
     */
    omit?: WatchOperationOmit<ExtArgs> | null
    /**
     * The data used to update WatchOperations.
     */
    data: XOR<WatchOperationUpdateManyMutationInput, WatchOperationUncheckedUpdateManyInput>
    /**
     * Filter which WatchOperations to update
     */
    where?: WatchOperationWhereInput
    /**
     * Limit how many WatchOperations to update.
     */
    limit?: number
  }

  /**
   * WatchOperation upsert
   */
  export type WatchOperationUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchOperation
     */
    select?: WatchOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchOperation
     */
    omit?: WatchOperationOmit<ExtArgs> | null
    /**
     * The filter to search for the WatchOperation to update in case it exists.
     */
    where: WatchOperationWhereUniqueInput
    /**
     * In case the WatchOperation found by the `where` argument doesn't exist, create a new WatchOperation with this data.
     */
    create: XOR<WatchOperationCreateInput, WatchOperationUncheckedCreateInput>
    /**
     * In case the WatchOperation was found with the provided `where` argument, update it with this data.
     */
    update: XOR<WatchOperationUpdateInput, WatchOperationUncheckedUpdateInput>
  }

  /**
   * WatchOperation delete
   */
  export type WatchOperationDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchOperation
     */
    select?: WatchOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchOperation
     */
    omit?: WatchOperationOmit<ExtArgs> | null
    /**
     * Filter which WatchOperation to delete.
     */
    where: WatchOperationWhereUniqueInput
  }

  /**
   * WatchOperation deleteMany
   */
  export type WatchOperationDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which WatchOperations to delete
     */
    where?: WatchOperationWhereInput
    /**
     * Limit how many WatchOperations to delete.
     */
    limit?: number
  }

  /**
   * WatchOperation without action
   */
  export type WatchOperationDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the WatchOperation
     */
    select?: WatchOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the WatchOperation
     */
    omit?: WatchOperationOmit<ExtArgs> | null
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


  export const WatchPartyScalarFieldEnum: {
    id: 'id',
    hostId: 'hostId',
    title: 'title',
    sourceType: 'sourceType',
    sourceUrl: 'sourceUrl',
    status: 'status',
    positionMs: 'positionMs',
    playbackRate: 'playbackRate',
    serverTimestampMs: 'serverTimestampMs',
    version: 'version',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type WatchPartyScalarFieldEnum = (typeof WatchPartyScalarFieldEnum)[keyof typeof WatchPartyScalarFieldEnum]


  export const WatchPartyMemberScalarFieldEnum: {
    partyId: 'partyId',
    userId: 'userId',
    joinedAt: 'joinedAt'
  };

  export type WatchPartyMemberScalarFieldEnum = (typeof WatchPartyMemberScalarFieldEnum)[keyof typeof WatchPartyMemberScalarFieldEnum]


  export const WatchPartyChatScalarFieldEnum: {
    id: 'id',
    partyId: 'partyId',
    senderId: 'senderId',
    body: 'body',
    idempotencyKey: 'idempotencyKey',
    createdAt: 'createdAt'
  };

  export type WatchPartyChatScalarFieldEnum = (typeof WatchPartyChatScalarFieldEnum)[keyof typeof WatchPartyChatScalarFieldEnum]


  export const WatchOperationScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    idempotencyKey: 'idempotencyKey',
    partyId: 'partyId',
    action: 'action',
    createdAt: 'createdAt'
  };

  export type WatchOperationScalarFieldEnum = (typeof WatchOperationScalarFieldEnum)[keyof typeof WatchOperationScalarFieldEnum]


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
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'Int[]'
   */
  export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>
    


  /**
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>
    


  /**
   * Reference to a field of type 'Float[]'
   */
  export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float[]'>
    


  /**
   * Reference to a field of type 'BigInt'
   */
  export type BigIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'BigInt'>
    


  /**
   * Reference to a field of type 'BigInt[]'
   */
  export type ListBigIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'BigInt[]'>
    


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
   * Deep Input Types
   */


  export type WatchPartyWhereInput = {
    AND?: WatchPartyWhereInput | WatchPartyWhereInput[]
    OR?: WatchPartyWhereInput[]
    NOT?: WatchPartyWhereInput | WatchPartyWhereInput[]
    id?: UuidFilter<"WatchParty"> | string
    hostId?: UuidFilter<"WatchParty"> | string
    title?: StringFilter<"WatchParty"> | string
    sourceType?: StringFilter<"WatchParty"> | string
    sourceUrl?: StringFilter<"WatchParty"> | string
    status?: StringFilter<"WatchParty"> | string
    positionMs?: IntFilter<"WatchParty"> | number
    playbackRate?: FloatFilter<"WatchParty"> | number
    serverTimestampMs?: BigIntFilter<"WatchParty"> | bigint | number
    version?: IntFilter<"WatchParty"> | number
    createdAt?: DateTimeFilter<"WatchParty"> | Date | string
    updatedAt?: DateTimeFilter<"WatchParty"> | Date | string
    members?: WatchPartyMemberListRelationFilter
    chat?: WatchPartyChatListRelationFilter
  }

  export type WatchPartyOrderByWithRelationInput = {
    id?: SortOrder
    hostId?: SortOrder
    title?: SortOrder
    sourceType?: SortOrder
    sourceUrl?: SortOrder
    status?: SortOrder
    positionMs?: SortOrder
    playbackRate?: SortOrder
    serverTimestampMs?: SortOrder
    version?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    members?: WatchPartyMemberOrderByRelationAggregateInput
    chat?: WatchPartyChatOrderByRelationAggregateInput
  }

  export type WatchPartyWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: WatchPartyWhereInput | WatchPartyWhereInput[]
    OR?: WatchPartyWhereInput[]
    NOT?: WatchPartyWhereInput | WatchPartyWhereInput[]
    hostId?: UuidFilter<"WatchParty"> | string
    title?: StringFilter<"WatchParty"> | string
    sourceType?: StringFilter<"WatchParty"> | string
    sourceUrl?: StringFilter<"WatchParty"> | string
    status?: StringFilter<"WatchParty"> | string
    positionMs?: IntFilter<"WatchParty"> | number
    playbackRate?: FloatFilter<"WatchParty"> | number
    serverTimestampMs?: BigIntFilter<"WatchParty"> | bigint | number
    version?: IntFilter<"WatchParty"> | number
    createdAt?: DateTimeFilter<"WatchParty"> | Date | string
    updatedAt?: DateTimeFilter<"WatchParty"> | Date | string
    members?: WatchPartyMemberListRelationFilter
    chat?: WatchPartyChatListRelationFilter
  }, "id">

  export type WatchPartyOrderByWithAggregationInput = {
    id?: SortOrder
    hostId?: SortOrder
    title?: SortOrder
    sourceType?: SortOrder
    sourceUrl?: SortOrder
    status?: SortOrder
    positionMs?: SortOrder
    playbackRate?: SortOrder
    serverTimestampMs?: SortOrder
    version?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: WatchPartyCountOrderByAggregateInput
    _avg?: WatchPartyAvgOrderByAggregateInput
    _max?: WatchPartyMaxOrderByAggregateInput
    _min?: WatchPartyMinOrderByAggregateInput
    _sum?: WatchPartySumOrderByAggregateInput
  }

  export type WatchPartyScalarWhereWithAggregatesInput = {
    AND?: WatchPartyScalarWhereWithAggregatesInput | WatchPartyScalarWhereWithAggregatesInput[]
    OR?: WatchPartyScalarWhereWithAggregatesInput[]
    NOT?: WatchPartyScalarWhereWithAggregatesInput | WatchPartyScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"WatchParty"> | string
    hostId?: UuidWithAggregatesFilter<"WatchParty"> | string
    title?: StringWithAggregatesFilter<"WatchParty"> | string
    sourceType?: StringWithAggregatesFilter<"WatchParty"> | string
    sourceUrl?: StringWithAggregatesFilter<"WatchParty"> | string
    status?: StringWithAggregatesFilter<"WatchParty"> | string
    positionMs?: IntWithAggregatesFilter<"WatchParty"> | number
    playbackRate?: FloatWithAggregatesFilter<"WatchParty"> | number
    serverTimestampMs?: BigIntWithAggregatesFilter<"WatchParty"> | bigint | number
    version?: IntWithAggregatesFilter<"WatchParty"> | number
    createdAt?: DateTimeWithAggregatesFilter<"WatchParty"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"WatchParty"> | Date | string
  }

  export type WatchPartyMemberWhereInput = {
    AND?: WatchPartyMemberWhereInput | WatchPartyMemberWhereInput[]
    OR?: WatchPartyMemberWhereInput[]
    NOT?: WatchPartyMemberWhereInput | WatchPartyMemberWhereInput[]
    partyId?: UuidFilter<"WatchPartyMember"> | string
    userId?: UuidFilter<"WatchPartyMember"> | string
    joinedAt?: DateTimeFilter<"WatchPartyMember"> | Date | string
    party?: XOR<WatchPartyScalarRelationFilter, WatchPartyWhereInput>
  }

  export type WatchPartyMemberOrderByWithRelationInput = {
    partyId?: SortOrder
    userId?: SortOrder
    joinedAt?: SortOrder
    party?: WatchPartyOrderByWithRelationInput
  }

  export type WatchPartyMemberWhereUniqueInput = Prisma.AtLeast<{
    partyId_userId?: WatchPartyMemberPartyIdUserIdCompoundUniqueInput
    AND?: WatchPartyMemberWhereInput | WatchPartyMemberWhereInput[]
    OR?: WatchPartyMemberWhereInput[]
    NOT?: WatchPartyMemberWhereInput | WatchPartyMemberWhereInput[]
    partyId?: UuidFilter<"WatchPartyMember"> | string
    userId?: UuidFilter<"WatchPartyMember"> | string
    joinedAt?: DateTimeFilter<"WatchPartyMember"> | Date | string
    party?: XOR<WatchPartyScalarRelationFilter, WatchPartyWhereInput>
  }, "partyId_userId">

  export type WatchPartyMemberOrderByWithAggregationInput = {
    partyId?: SortOrder
    userId?: SortOrder
    joinedAt?: SortOrder
    _count?: WatchPartyMemberCountOrderByAggregateInput
    _max?: WatchPartyMemberMaxOrderByAggregateInput
    _min?: WatchPartyMemberMinOrderByAggregateInput
  }

  export type WatchPartyMemberScalarWhereWithAggregatesInput = {
    AND?: WatchPartyMemberScalarWhereWithAggregatesInput | WatchPartyMemberScalarWhereWithAggregatesInput[]
    OR?: WatchPartyMemberScalarWhereWithAggregatesInput[]
    NOT?: WatchPartyMemberScalarWhereWithAggregatesInput | WatchPartyMemberScalarWhereWithAggregatesInput[]
    partyId?: UuidWithAggregatesFilter<"WatchPartyMember"> | string
    userId?: UuidWithAggregatesFilter<"WatchPartyMember"> | string
    joinedAt?: DateTimeWithAggregatesFilter<"WatchPartyMember"> | Date | string
  }

  export type WatchPartyChatWhereInput = {
    AND?: WatchPartyChatWhereInput | WatchPartyChatWhereInput[]
    OR?: WatchPartyChatWhereInput[]
    NOT?: WatchPartyChatWhereInput | WatchPartyChatWhereInput[]
    id?: UuidFilter<"WatchPartyChat"> | string
    partyId?: UuidFilter<"WatchPartyChat"> | string
    senderId?: UuidFilter<"WatchPartyChat"> | string
    body?: StringFilter<"WatchPartyChat"> | string
    idempotencyKey?: UuidFilter<"WatchPartyChat"> | string
    createdAt?: DateTimeFilter<"WatchPartyChat"> | Date | string
    party?: XOR<WatchPartyScalarRelationFilter, WatchPartyWhereInput>
  }

  export type WatchPartyChatOrderByWithRelationInput = {
    id?: SortOrder
    partyId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    idempotencyKey?: SortOrder
    createdAt?: SortOrder
    party?: WatchPartyOrderByWithRelationInput
  }

  export type WatchPartyChatWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    senderId_idempotencyKey?: WatchPartyChatSenderIdIdempotencyKeyCompoundUniqueInput
    AND?: WatchPartyChatWhereInput | WatchPartyChatWhereInput[]
    OR?: WatchPartyChatWhereInput[]
    NOT?: WatchPartyChatWhereInput | WatchPartyChatWhereInput[]
    partyId?: UuidFilter<"WatchPartyChat"> | string
    senderId?: UuidFilter<"WatchPartyChat"> | string
    body?: StringFilter<"WatchPartyChat"> | string
    idempotencyKey?: UuidFilter<"WatchPartyChat"> | string
    createdAt?: DateTimeFilter<"WatchPartyChat"> | Date | string
    party?: XOR<WatchPartyScalarRelationFilter, WatchPartyWhereInput>
  }, "id" | "senderId_idempotencyKey">

  export type WatchPartyChatOrderByWithAggregationInput = {
    id?: SortOrder
    partyId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    idempotencyKey?: SortOrder
    createdAt?: SortOrder
    _count?: WatchPartyChatCountOrderByAggregateInput
    _max?: WatchPartyChatMaxOrderByAggregateInput
    _min?: WatchPartyChatMinOrderByAggregateInput
  }

  export type WatchPartyChatScalarWhereWithAggregatesInput = {
    AND?: WatchPartyChatScalarWhereWithAggregatesInput | WatchPartyChatScalarWhereWithAggregatesInput[]
    OR?: WatchPartyChatScalarWhereWithAggregatesInput[]
    NOT?: WatchPartyChatScalarWhereWithAggregatesInput | WatchPartyChatScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"WatchPartyChat"> | string
    partyId?: UuidWithAggregatesFilter<"WatchPartyChat"> | string
    senderId?: UuidWithAggregatesFilter<"WatchPartyChat"> | string
    body?: StringWithAggregatesFilter<"WatchPartyChat"> | string
    idempotencyKey?: UuidWithAggregatesFilter<"WatchPartyChat"> | string
    createdAt?: DateTimeWithAggregatesFilter<"WatchPartyChat"> | Date | string
  }

  export type WatchOperationWhereInput = {
    AND?: WatchOperationWhereInput | WatchOperationWhereInput[]
    OR?: WatchOperationWhereInput[]
    NOT?: WatchOperationWhereInput | WatchOperationWhereInput[]
    id?: UuidFilter<"WatchOperation"> | string
    userId?: UuidFilter<"WatchOperation"> | string
    idempotencyKey?: UuidFilter<"WatchOperation"> | string
    partyId?: UuidFilter<"WatchOperation"> | string
    action?: StringFilter<"WatchOperation"> | string
    createdAt?: DateTimeFilter<"WatchOperation"> | Date | string
  }

  export type WatchOperationOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    partyId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type WatchOperationWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    userId_idempotencyKey?: WatchOperationUserIdIdempotencyKeyCompoundUniqueInput
    AND?: WatchOperationWhereInput | WatchOperationWhereInput[]
    OR?: WatchOperationWhereInput[]
    NOT?: WatchOperationWhereInput | WatchOperationWhereInput[]
    userId?: UuidFilter<"WatchOperation"> | string
    idempotencyKey?: UuidFilter<"WatchOperation"> | string
    partyId?: UuidFilter<"WatchOperation"> | string
    action?: StringFilter<"WatchOperation"> | string
    createdAt?: DateTimeFilter<"WatchOperation"> | Date | string
  }, "id" | "userId_idempotencyKey">

  export type WatchOperationOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    partyId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
    _count?: WatchOperationCountOrderByAggregateInput
    _max?: WatchOperationMaxOrderByAggregateInput
    _min?: WatchOperationMinOrderByAggregateInput
  }

  export type WatchOperationScalarWhereWithAggregatesInput = {
    AND?: WatchOperationScalarWhereWithAggregatesInput | WatchOperationScalarWhereWithAggregatesInput[]
    OR?: WatchOperationScalarWhereWithAggregatesInput[]
    NOT?: WatchOperationScalarWhereWithAggregatesInput | WatchOperationScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"WatchOperation"> | string
    userId?: UuidWithAggregatesFilter<"WatchOperation"> | string
    idempotencyKey?: UuidWithAggregatesFilter<"WatchOperation"> | string
    partyId?: UuidWithAggregatesFilter<"WatchOperation"> | string
    action?: StringWithAggregatesFilter<"WatchOperation"> | string
    createdAt?: DateTimeWithAggregatesFilter<"WatchOperation"> | Date | string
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

  export type WatchPartyCreateInput = {
    id?: string
    hostId: string
    title: string
    sourceType: string
    sourceUrl: string
    status?: string
    positionMs?: number
    playbackRate?: number
    serverTimestampMs: bigint | number
    version?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    members?: WatchPartyMemberCreateNestedManyWithoutPartyInput
    chat?: WatchPartyChatCreateNestedManyWithoutPartyInput
  }

  export type WatchPartyUncheckedCreateInput = {
    id?: string
    hostId: string
    title: string
    sourceType: string
    sourceUrl: string
    status?: string
    positionMs?: number
    playbackRate?: number
    serverTimestampMs: bigint | number
    version?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    members?: WatchPartyMemberUncheckedCreateNestedManyWithoutPartyInput
    chat?: WatchPartyChatUncheckedCreateNestedManyWithoutPartyInput
  }

  export type WatchPartyUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    sourceType?: StringFieldUpdateOperationsInput | string
    sourceUrl?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    positionMs?: IntFieldUpdateOperationsInput | number
    playbackRate?: FloatFieldUpdateOperationsInput | number
    serverTimestampMs?: BigIntFieldUpdateOperationsInput | bigint | number
    version?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    members?: WatchPartyMemberUpdateManyWithoutPartyNestedInput
    chat?: WatchPartyChatUpdateManyWithoutPartyNestedInput
  }

  export type WatchPartyUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    sourceType?: StringFieldUpdateOperationsInput | string
    sourceUrl?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    positionMs?: IntFieldUpdateOperationsInput | number
    playbackRate?: FloatFieldUpdateOperationsInput | number
    serverTimestampMs?: BigIntFieldUpdateOperationsInput | bigint | number
    version?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    members?: WatchPartyMemberUncheckedUpdateManyWithoutPartyNestedInput
    chat?: WatchPartyChatUncheckedUpdateManyWithoutPartyNestedInput
  }

  export type WatchPartyCreateManyInput = {
    id?: string
    hostId: string
    title: string
    sourceType: string
    sourceUrl: string
    status?: string
    positionMs?: number
    playbackRate?: number
    serverTimestampMs: bigint | number
    version?: number
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type WatchPartyUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    sourceType?: StringFieldUpdateOperationsInput | string
    sourceUrl?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    positionMs?: IntFieldUpdateOperationsInput | number
    playbackRate?: FloatFieldUpdateOperationsInput | number
    serverTimestampMs?: BigIntFieldUpdateOperationsInput | bigint | number
    version?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchPartyUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    sourceType?: StringFieldUpdateOperationsInput | string
    sourceUrl?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    positionMs?: IntFieldUpdateOperationsInput | number
    playbackRate?: FloatFieldUpdateOperationsInput | number
    serverTimestampMs?: BigIntFieldUpdateOperationsInput | bigint | number
    version?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchPartyMemberCreateInput = {
    userId: string
    joinedAt?: Date | string
    party: WatchPartyCreateNestedOneWithoutMembersInput
  }

  export type WatchPartyMemberUncheckedCreateInput = {
    partyId: string
    userId: string
    joinedAt?: Date | string
  }

  export type WatchPartyMemberUpdateInput = {
    userId?: StringFieldUpdateOperationsInput | string
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    party?: WatchPartyUpdateOneRequiredWithoutMembersNestedInput
  }

  export type WatchPartyMemberUncheckedUpdateInput = {
    partyId?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchPartyMemberCreateManyInput = {
    partyId: string
    userId: string
    joinedAt?: Date | string
  }

  export type WatchPartyMemberUpdateManyMutationInput = {
    userId?: StringFieldUpdateOperationsInput | string
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchPartyMemberUncheckedUpdateManyInput = {
    partyId?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchPartyChatCreateInput = {
    id?: string
    senderId: string
    body: string
    idempotencyKey: string
    createdAt?: Date | string
    party: WatchPartyCreateNestedOneWithoutChatInput
  }

  export type WatchPartyChatUncheckedCreateInput = {
    id?: string
    partyId: string
    senderId: string
    body: string
    idempotencyKey: string
    createdAt?: Date | string
  }

  export type WatchPartyChatUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    party?: WatchPartyUpdateOneRequiredWithoutChatNestedInput
  }

  export type WatchPartyChatUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    partyId?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchPartyChatCreateManyInput = {
    id?: string
    partyId: string
    senderId: string
    body: string
    idempotencyKey: string
    createdAt?: Date | string
  }

  export type WatchPartyChatUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchPartyChatUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    partyId?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchOperationCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    partyId: string
    action: string
    createdAt?: Date | string
  }

  export type WatchOperationUncheckedCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    partyId: string
    action: string
    createdAt?: Date | string
  }

  export type WatchOperationUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    partyId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchOperationUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    partyId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchOperationCreateManyInput = {
    id?: string
    userId: string
    idempotencyKey: string
    partyId: string
    action: string
    createdAt?: Date | string
  }

  export type WatchOperationUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    partyId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchOperationUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    partyId?: StringFieldUpdateOperationsInput | string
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

  export type BigIntFilter<$PrismaModel = never> = {
    equals?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    in?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel>
    notIn?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel>
    lt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    lte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    not?: NestedBigIntFilter<$PrismaModel> | bigint | number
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

  export type WatchPartyMemberListRelationFilter = {
    every?: WatchPartyMemberWhereInput
    some?: WatchPartyMemberWhereInput
    none?: WatchPartyMemberWhereInput
  }

  export type WatchPartyChatListRelationFilter = {
    every?: WatchPartyChatWhereInput
    some?: WatchPartyChatWhereInput
    none?: WatchPartyChatWhereInput
  }

  export type WatchPartyMemberOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type WatchPartyChatOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type WatchPartyCountOrderByAggregateInput = {
    id?: SortOrder
    hostId?: SortOrder
    title?: SortOrder
    sourceType?: SortOrder
    sourceUrl?: SortOrder
    status?: SortOrder
    positionMs?: SortOrder
    playbackRate?: SortOrder
    serverTimestampMs?: SortOrder
    version?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type WatchPartyAvgOrderByAggregateInput = {
    positionMs?: SortOrder
    playbackRate?: SortOrder
    serverTimestampMs?: SortOrder
    version?: SortOrder
  }

  export type WatchPartyMaxOrderByAggregateInput = {
    id?: SortOrder
    hostId?: SortOrder
    title?: SortOrder
    sourceType?: SortOrder
    sourceUrl?: SortOrder
    status?: SortOrder
    positionMs?: SortOrder
    playbackRate?: SortOrder
    serverTimestampMs?: SortOrder
    version?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type WatchPartyMinOrderByAggregateInput = {
    id?: SortOrder
    hostId?: SortOrder
    title?: SortOrder
    sourceType?: SortOrder
    sourceUrl?: SortOrder
    status?: SortOrder
    positionMs?: SortOrder
    playbackRate?: SortOrder
    serverTimestampMs?: SortOrder
    version?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type WatchPartySumOrderByAggregateInput = {
    positionMs?: SortOrder
    playbackRate?: SortOrder
    serverTimestampMs?: SortOrder
    version?: SortOrder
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

  export type BigIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    in?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel>
    notIn?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel>
    lt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    lte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    not?: NestedBigIntWithAggregatesFilter<$PrismaModel> | bigint | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedBigIntFilter<$PrismaModel>
    _min?: NestedBigIntFilter<$PrismaModel>
    _max?: NestedBigIntFilter<$PrismaModel>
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

  export type WatchPartyScalarRelationFilter = {
    is?: WatchPartyWhereInput
    isNot?: WatchPartyWhereInput
  }

  export type WatchPartyMemberPartyIdUserIdCompoundUniqueInput = {
    partyId: string
    userId: string
  }

  export type WatchPartyMemberCountOrderByAggregateInput = {
    partyId?: SortOrder
    userId?: SortOrder
    joinedAt?: SortOrder
  }

  export type WatchPartyMemberMaxOrderByAggregateInput = {
    partyId?: SortOrder
    userId?: SortOrder
    joinedAt?: SortOrder
  }

  export type WatchPartyMemberMinOrderByAggregateInput = {
    partyId?: SortOrder
    userId?: SortOrder
    joinedAt?: SortOrder
  }

  export type WatchPartyChatSenderIdIdempotencyKeyCompoundUniqueInput = {
    senderId: string
    idempotencyKey: string
  }

  export type WatchPartyChatCountOrderByAggregateInput = {
    id?: SortOrder
    partyId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    idempotencyKey?: SortOrder
    createdAt?: SortOrder
  }

  export type WatchPartyChatMaxOrderByAggregateInput = {
    id?: SortOrder
    partyId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    idempotencyKey?: SortOrder
    createdAt?: SortOrder
  }

  export type WatchPartyChatMinOrderByAggregateInput = {
    id?: SortOrder
    partyId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    idempotencyKey?: SortOrder
    createdAt?: SortOrder
  }

  export type WatchOperationUserIdIdempotencyKeyCompoundUniqueInput = {
    userId: string
    idempotencyKey: string
  }

  export type WatchOperationCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    partyId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type WatchOperationMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    partyId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type WatchOperationMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    partyId?: SortOrder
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

  export type WatchPartyMemberCreateNestedManyWithoutPartyInput = {
    create?: XOR<WatchPartyMemberCreateWithoutPartyInput, WatchPartyMemberUncheckedCreateWithoutPartyInput> | WatchPartyMemberCreateWithoutPartyInput[] | WatchPartyMemberUncheckedCreateWithoutPartyInput[]
    connectOrCreate?: WatchPartyMemberCreateOrConnectWithoutPartyInput | WatchPartyMemberCreateOrConnectWithoutPartyInput[]
    createMany?: WatchPartyMemberCreateManyPartyInputEnvelope
    connect?: WatchPartyMemberWhereUniqueInput | WatchPartyMemberWhereUniqueInput[]
  }

  export type WatchPartyChatCreateNestedManyWithoutPartyInput = {
    create?: XOR<WatchPartyChatCreateWithoutPartyInput, WatchPartyChatUncheckedCreateWithoutPartyInput> | WatchPartyChatCreateWithoutPartyInput[] | WatchPartyChatUncheckedCreateWithoutPartyInput[]
    connectOrCreate?: WatchPartyChatCreateOrConnectWithoutPartyInput | WatchPartyChatCreateOrConnectWithoutPartyInput[]
    createMany?: WatchPartyChatCreateManyPartyInputEnvelope
    connect?: WatchPartyChatWhereUniqueInput | WatchPartyChatWhereUniqueInput[]
  }

  export type WatchPartyMemberUncheckedCreateNestedManyWithoutPartyInput = {
    create?: XOR<WatchPartyMemberCreateWithoutPartyInput, WatchPartyMemberUncheckedCreateWithoutPartyInput> | WatchPartyMemberCreateWithoutPartyInput[] | WatchPartyMemberUncheckedCreateWithoutPartyInput[]
    connectOrCreate?: WatchPartyMemberCreateOrConnectWithoutPartyInput | WatchPartyMemberCreateOrConnectWithoutPartyInput[]
    createMany?: WatchPartyMemberCreateManyPartyInputEnvelope
    connect?: WatchPartyMemberWhereUniqueInput | WatchPartyMemberWhereUniqueInput[]
  }

  export type WatchPartyChatUncheckedCreateNestedManyWithoutPartyInput = {
    create?: XOR<WatchPartyChatCreateWithoutPartyInput, WatchPartyChatUncheckedCreateWithoutPartyInput> | WatchPartyChatCreateWithoutPartyInput[] | WatchPartyChatUncheckedCreateWithoutPartyInput[]
    connectOrCreate?: WatchPartyChatCreateOrConnectWithoutPartyInput | WatchPartyChatCreateOrConnectWithoutPartyInput[]
    createMany?: WatchPartyChatCreateManyPartyInputEnvelope
    connect?: WatchPartyChatWhereUniqueInput | WatchPartyChatWhereUniqueInput[]
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type FloatFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type BigIntFieldUpdateOperationsInput = {
    set?: bigint | number
    increment?: bigint | number
    decrement?: bigint | number
    multiply?: bigint | number
    divide?: bigint | number
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type WatchPartyMemberUpdateManyWithoutPartyNestedInput = {
    create?: XOR<WatchPartyMemberCreateWithoutPartyInput, WatchPartyMemberUncheckedCreateWithoutPartyInput> | WatchPartyMemberCreateWithoutPartyInput[] | WatchPartyMemberUncheckedCreateWithoutPartyInput[]
    connectOrCreate?: WatchPartyMemberCreateOrConnectWithoutPartyInput | WatchPartyMemberCreateOrConnectWithoutPartyInput[]
    upsert?: WatchPartyMemberUpsertWithWhereUniqueWithoutPartyInput | WatchPartyMemberUpsertWithWhereUniqueWithoutPartyInput[]
    createMany?: WatchPartyMemberCreateManyPartyInputEnvelope
    set?: WatchPartyMemberWhereUniqueInput | WatchPartyMemberWhereUniqueInput[]
    disconnect?: WatchPartyMemberWhereUniqueInput | WatchPartyMemberWhereUniqueInput[]
    delete?: WatchPartyMemberWhereUniqueInput | WatchPartyMemberWhereUniqueInput[]
    connect?: WatchPartyMemberWhereUniqueInput | WatchPartyMemberWhereUniqueInput[]
    update?: WatchPartyMemberUpdateWithWhereUniqueWithoutPartyInput | WatchPartyMemberUpdateWithWhereUniqueWithoutPartyInput[]
    updateMany?: WatchPartyMemberUpdateManyWithWhereWithoutPartyInput | WatchPartyMemberUpdateManyWithWhereWithoutPartyInput[]
    deleteMany?: WatchPartyMemberScalarWhereInput | WatchPartyMemberScalarWhereInput[]
  }

  export type WatchPartyChatUpdateManyWithoutPartyNestedInput = {
    create?: XOR<WatchPartyChatCreateWithoutPartyInput, WatchPartyChatUncheckedCreateWithoutPartyInput> | WatchPartyChatCreateWithoutPartyInput[] | WatchPartyChatUncheckedCreateWithoutPartyInput[]
    connectOrCreate?: WatchPartyChatCreateOrConnectWithoutPartyInput | WatchPartyChatCreateOrConnectWithoutPartyInput[]
    upsert?: WatchPartyChatUpsertWithWhereUniqueWithoutPartyInput | WatchPartyChatUpsertWithWhereUniqueWithoutPartyInput[]
    createMany?: WatchPartyChatCreateManyPartyInputEnvelope
    set?: WatchPartyChatWhereUniqueInput | WatchPartyChatWhereUniqueInput[]
    disconnect?: WatchPartyChatWhereUniqueInput | WatchPartyChatWhereUniqueInput[]
    delete?: WatchPartyChatWhereUniqueInput | WatchPartyChatWhereUniqueInput[]
    connect?: WatchPartyChatWhereUniqueInput | WatchPartyChatWhereUniqueInput[]
    update?: WatchPartyChatUpdateWithWhereUniqueWithoutPartyInput | WatchPartyChatUpdateWithWhereUniqueWithoutPartyInput[]
    updateMany?: WatchPartyChatUpdateManyWithWhereWithoutPartyInput | WatchPartyChatUpdateManyWithWhereWithoutPartyInput[]
    deleteMany?: WatchPartyChatScalarWhereInput | WatchPartyChatScalarWhereInput[]
  }

  export type WatchPartyMemberUncheckedUpdateManyWithoutPartyNestedInput = {
    create?: XOR<WatchPartyMemberCreateWithoutPartyInput, WatchPartyMemberUncheckedCreateWithoutPartyInput> | WatchPartyMemberCreateWithoutPartyInput[] | WatchPartyMemberUncheckedCreateWithoutPartyInput[]
    connectOrCreate?: WatchPartyMemberCreateOrConnectWithoutPartyInput | WatchPartyMemberCreateOrConnectWithoutPartyInput[]
    upsert?: WatchPartyMemberUpsertWithWhereUniqueWithoutPartyInput | WatchPartyMemberUpsertWithWhereUniqueWithoutPartyInput[]
    createMany?: WatchPartyMemberCreateManyPartyInputEnvelope
    set?: WatchPartyMemberWhereUniqueInput | WatchPartyMemberWhereUniqueInput[]
    disconnect?: WatchPartyMemberWhereUniqueInput | WatchPartyMemberWhereUniqueInput[]
    delete?: WatchPartyMemberWhereUniqueInput | WatchPartyMemberWhereUniqueInput[]
    connect?: WatchPartyMemberWhereUniqueInput | WatchPartyMemberWhereUniqueInput[]
    update?: WatchPartyMemberUpdateWithWhereUniqueWithoutPartyInput | WatchPartyMemberUpdateWithWhereUniqueWithoutPartyInput[]
    updateMany?: WatchPartyMemberUpdateManyWithWhereWithoutPartyInput | WatchPartyMemberUpdateManyWithWhereWithoutPartyInput[]
    deleteMany?: WatchPartyMemberScalarWhereInput | WatchPartyMemberScalarWhereInput[]
  }

  export type WatchPartyChatUncheckedUpdateManyWithoutPartyNestedInput = {
    create?: XOR<WatchPartyChatCreateWithoutPartyInput, WatchPartyChatUncheckedCreateWithoutPartyInput> | WatchPartyChatCreateWithoutPartyInput[] | WatchPartyChatUncheckedCreateWithoutPartyInput[]
    connectOrCreate?: WatchPartyChatCreateOrConnectWithoutPartyInput | WatchPartyChatCreateOrConnectWithoutPartyInput[]
    upsert?: WatchPartyChatUpsertWithWhereUniqueWithoutPartyInput | WatchPartyChatUpsertWithWhereUniqueWithoutPartyInput[]
    createMany?: WatchPartyChatCreateManyPartyInputEnvelope
    set?: WatchPartyChatWhereUniqueInput | WatchPartyChatWhereUniqueInput[]
    disconnect?: WatchPartyChatWhereUniqueInput | WatchPartyChatWhereUniqueInput[]
    delete?: WatchPartyChatWhereUniqueInput | WatchPartyChatWhereUniqueInput[]
    connect?: WatchPartyChatWhereUniqueInput | WatchPartyChatWhereUniqueInput[]
    update?: WatchPartyChatUpdateWithWhereUniqueWithoutPartyInput | WatchPartyChatUpdateWithWhereUniqueWithoutPartyInput[]
    updateMany?: WatchPartyChatUpdateManyWithWhereWithoutPartyInput | WatchPartyChatUpdateManyWithWhereWithoutPartyInput[]
    deleteMany?: WatchPartyChatScalarWhereInput | WatchPartyChatScalarWhereInput[]
  }

  export type WatchPartyCreateNestedOneWithoutMembersInput = {
    create?: XOR<WatchPartyCreateWithoutMembersInput, WatchPartyUncheckedCreateWithoutMembersInput>
    connectOrCreate?: WatchPartyCreateOrConnectWithoutMembersInput
    connect?: WatchPartyWhereUniqueInput
  }

  export type WatchPartyUpdateOneRequiredWithoutMembersNestedInput = {
    create?: XOR<WatchPartyCreateWithoutMembersInput, WatchPartyUncheckedCreateWithoutMembersInput>
    connectOrCreate?: WatchPartyCreateOrConnectWithoutMembersInput
    upsert?: WatchPartyUpsertWithoutMembersInput
    connect?: WatchPartyWhereUniqueInput
    update?: XOR<XOR<WatchPartyUpdateToOneWithWhereWithoutMembersInput, WatchPartyUpdateWithoutMembersInput>, WatchPartyUncheckedUpdateWithoutMembersInput>
  }

  export type WatchPartyCreateNestedOneWithoutChatInput = {
    create?: XOR<WatchPartyCreateWithoutChatInput, WatchPartyUncheckedCreateWithoutChatInput>
    connectOrCreate?: WatchPartyCreateOrConnectWithoutChatInput
    connect?: WatchPartyWhereUniqueInput
  }

  export type WatchPartyUpdateOneRequiredWithoutChatNestedInput = {
    create?: XOR<WatchPartyCreateWithoutChatInput, WatchPartyUncheckedCreateWithoutChatInput>
    connectOrCreate?: WatchPartyCreateOrConnectWithoutChatInput
    upsert?: WatchPartyUpsertWithoutChatInput
    connect?: WatchPartyWhereUniqueInput
    update?: XOR<XOR<WatchPartyUpdateToOneWithWhereWithoutChatInput, WatchPartyUpdateWithoutChatInput>, WatchPartyUncheckedUpdateWithoutChatInput>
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

  export type NestedBigIntFilter<$PrismaModel = never> = {
    equals?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    in?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel>
    notIn?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel>
    lt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    lte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    not?: NestedBigIntFilter<$PrismaModel> | bigint | number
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

  export type NestedBigIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    in?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel>
    notIn?: bigint[] | number[] | ListBigIntFieldRefInput<$PrismaModel>
    lt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    lte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gt?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    gte?: bigint | number | BigIntFieldRefInput<$PrismaModel>
    not?: NestedBigIntWithAggregatesFilter<$PrismaModel> | bigint | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedBigIntFilter<$PrismaModel>
    _min?: NestedBigIntFilter<$PrismaModel>
    _max?: NestedBigIntFilter<$PrismaModel>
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

  export type WatchPartyMemberCreateWithoutPartyInput = {
    userId: string
    joinedAt?: Date | string
  }

  export type WatchPartyMemberUncheckedCreateWithoutPartyInput = {
    userId: string
    joinedAt?: Date | string
  }

  export type WatchPartyMemberCreateOrConnectWithoutPartyInput = {
    where: WatchPartyMemberWhereUniqueInput
    create: XOR<WatchPartyMemberCreateWithoutPartyInput, WatchPartyMemberUncheckedCreateWithoutPartyInput>
  }

  export type WatchPartyMemberCreateManyPartyInputEnvelope = {
    data: WatchPartyMemberCreateManyPartyInput | WatchPartyMemberCreateManyPartyInput[]
    skipDuplicates?: boolean
  }

  export type WatchPartyChatCreateWithoutPartyInput = {
    id?: string
    senderId: string
    body: string
    idempotencyKey: string
    createdAt?: Date | string
  }

  export type WatchPartyChatUncheckedCreateWithoutPartyInput = {
    id?: string
    senderId: string
    body: string
    idempotencyKey: string
    createdAt?: Date | string
  }

  export type WatchPartyChatCreateOrConnectWithoutPartyInput = {
    where: WatchPartyChatWhereUniqueInput
    create: XOR<WatchPartyChatCreateWithoutPartyInput, WatchPartyChatUncheckedCreateWithoutPartyInput>
  }

  export type WatchPartyChatCreateManyPartyInputEnvelope = {
    data: WatchPartyChatCreateManyPartyInput | WatchPartyChatCreateManyPartyInput[]
    skipDuplicates?: boolean
  }

  export type WatchPartyMemberUpsertWithWhereUniqueWithoutPartyInput = {
    where: WatchPartyMemberWhereUniqueInput
    update: XOR<WatchPartyMemberUpdateWithoutPartyInput, WatchPartyMemberUncheckedUpdateWithoutPartyInput>
    create: XOR<WatchPartyMemberCreateWithoutPartyInput, WatchPartyMemberUncheckedCreateWithoutPartyInput>
  }

  export type WatchPartyMemberUpdateWithWhereUniqueWithoutPartyInput = {
    where: WatchPartyMemberWhereUniqueInput
    data: XOR<WatchPartyMemberUpdateWithoutPartyInput, WatchPartyMemberUncheckedUpdateWithoutPartyInput>
  }

  export type WatchPartyMemberUpdateManyWithWhereWithoutPartyInput = {
    where: WatchPartyMemberScalarWhereInput
    data: XOR<WatchPartyMemberUpdateManyMutationInput, WatchPartyMemberUncheckedUpdateManyWithoutPartyInput>
  }

  export type WatchPartyMemberScalarWhereInput = {
    AND?: WatchPartyMemberScalarWhereInput | WatchPartyMemberScalarWhereInput[]
    OR?: WatchPartyMemberScalarWhereInput[]
    NOT?: WatchPartyMemberScalarWhereInput | WatchPartyMemberScalarWhereInput[]
    partyId?: UuidFilter<"WatchPartyMember"> | string
    userId?: UuidFilter<"WatchPartyMember"> | string
    joinedAt?: DateTimeFilter<"WatchPartyMember"> | Date | string
  }

  export type WatchPartyChatUpsertWithWhereUniqueWithoutPartyInput = {
    where: WatchPartyChatWhereUniqueInput
    update: XOR<WatchPartyChatUpdateWithoutPartyInput, WatchPartyChatUncheckedUpdateWithoutPartyInput>
    create: XOR<WatchPartyChatCreateWithoutPartyInput, WatchPartyChatUncheckedCreateWithoutPartyInput>
  }

  export type WatchPartyChatUpdateWithWhereUniqueWithoutPartyInput = {
    where: WatchPartyChatWhereUniqueInput
    data: XOR<WatchPartyChatUpdateWithoutPartyInput, WatchPartyChatUncheckedUpdateWithoutPartyInput>
  }

  export type WatchPartyChatUpdateManyWithWhereWithoutPartyInput = {
    where: WatchPartyChatScalarWhereInput
    data: XOR<WatchPartyChatUpdateManyMutationInput, WatchPartyChatUncheckedUpdateManyWithoutPartyInput>
  }

  export type WatchPartyChatScalarWhereInput = {
    AND?: WatchPartyChatScalarWhereInput | WatchPartyChatScalarWhereInput[]
    OR?: WatchPartyChatScalarWhereInput[]
    NOT?: WatchPartyChatScalarWhereInput | WatchPartyChatScalarWhereInput[]
    id?: UuidFilter<"WatchPartyChat"> | string
    partyId?: UuidFilter<"WatchPartyChat"> | string
    senderId?: UuidFilter<"WatchPartyChat"> | string
    body?: StringFilter<"WatchPartyChat"> | string
    idempotencyKey?: UuidFilter<"WatchPartyChat"> | string
    createdAt?: DateTimeFilter<"WatchPartyChat"> | Date | string
  }

  export type WatchPartyCreateWithoutMembersInput = {
    id?: string
    hostId: string
    title: string
    sourceType: string
    sourceUrl: string
    status?: string
    positionMs?: number
    playbackRate?: number
    serverTimestampMs: bigint | number
    version?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    chat?: WatchPartyChatCreateNestedManyWithoutPartyInput
  }

  export type WatchPartyUncheckedCreateWithoutMembersInput = {
    id?: string
    hostId: string
    title: string
    sourceType: string
    sourceUrl: string
    status?: string
    positionMs?: number
    playbackRate?: number
    serverTimestampMs: bigint | number
    version?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    chat?: WatchPartyChatUncheckedCreateNestedManyWithoutPartyInput
  }

  export type WatchPartyCreateOrConnectWithoutMembersInput = {
    where: WatchPartyWhereUniqueInput
    create: XOR<WatchPartyCreateWithoutMembersInput, WatchPartyUncheckedCreateWithoutMembersInput>
  }

  export type WatchPartyUpsertWithoutMembersInput = {
    update: XOR<WatchPartyUpdateWithoutMembersInput, WatchPartyUncheckedUpdateWithoutMembersInput>
    create: XOR<WatchPartyCreateWithoutMembersInput, WatchPartyUncheckedCreateWithoutMembersInput>
    where?: WatchPartyWhereInput
  }

  export type WatchPartyUpdateToOneWithWhereWithoutMembersInput = {
    where?: WatchPartyWhereInput
    data: XOR<WatchPartyUpdateWithoutMembersInput, WatchPartyUncheckedUpdateWithoutMembersInput>
  }

  export type WatchPartyUpdateWithoutMembersInput = {
    id?: StringFieldUpdateOperationsInput | string
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    sourceType?: StringFieldUpdateOperationsInput | string
    sourceUrl?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    positionMs?: IntFieldUpdateOperationsInput | number
    playbackRate?: FloatFieldUpdateOperationsInput | number
    serverTimestampMs?: BigIntFieldUpdateOperationsInput | bigint | number
    version?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    chat?: WatchPartyChatUpdateManyWithoutPartyNestedInput
  }

  export type WatchPartyUncheckedUpdateWithoutMembersInput = {
    id?: StringFieldUpdateOperationsInput | string
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    sourceType?: StringFieldUpdateOperationsInput | string
    sourceUrl?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    positionMs?: IntFieldUpdateOperationsInput | number
    playbackRate?: FloatFieldUpdateOperationsInput | number
    serverTimestampMs?: BigIntFieldUpdateOperationsInput | bigint | number
    version?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    chat?: WatchPartyChatUncheckedUpdateManyWithoutPartyNestedInput
  }

  export type WatchPartyCreateWithoutChatInput = {
    id?: string
    hostId: string
    title: string
    sourceType: string
    sourceUrl: string
    status?: string
    positionMs?: number
    playbackRate?: number
    serverTimestampMs: bigint | number
    version?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    members?: WatchPartyMemberCreateNestedManyWithoutPartyInput
  }

  export type WatchPartyUncheckedCreateWithoutChatInput = {
    id?: string
    hostId: string
    title: string
    sourceType: string
    sourceUrl: string
    status?: string
    positionMs?: number
    playbackRate?: number
    serverTimestampMs: bigint | number
    version?: number
    createdAt?: Date | string
    updatedAt?: Date | string
    members?: WatchPartyMemberUncheckedCreateNestedManyWithoutPartyInput
  }

  export type WatchPartyCreateOrConnectWithoutChatInput = {
    where: WatchPartyWhereUniqueInput
    create: XOR<WatchPartyCreateWithoutChatInput, WatchPartyUncheckedCreateWithoutChatInput>
  }

  export type WatchPartyUpsertWithoutChatInput = {
    update: XOR<WatchPartyUpdateWithoutChatInput, WatchPartyUncheckedUpdateWithoutChatInput>
    create: XOR<WatchPartyCreateWithoutChatInput, WatchPartyUncheckedCreateWithoutChatInput>
    where?: WatchPartyWhereInput
  }

  export type WatchPartyUpdateToOneWithWhereWithoutChatInput = {
    where?: WatchPartyWhereInput
    data: XOR<WatchPartyUpdateWithoutChatInput, WatchPartyUncheckedUpdateWithoutChatInput>
  }

  export type WatchPartyUpdateWithoutChatInput = {
    id?: StringFieldUpdateOperationsInput | string
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    sourceType?: StringFieldUpdateOperationsInput | string
    sourceUrl?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    positionMs?: IntFieldUpdateOperationsInput | number
    playbackRate?: FloatFieldUpdateOperationsInput | number
    serverTimestampMs?: BigIntFieldUpdateOperationsInput | bigint | number
    version?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    members?: WatchPartyMemberUpdateManyWithoutPartyNestedInput
  }

  export type WatchPartyUncheckedUpdateWithoutChatInput = {
    id?: StringFieldUpdateOperationsInput | string
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    sourceType?: StringFieldUpdateOperationsInput | string
    sourceUrl?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    positionMs?: IntFieldUpdateOperationsInput | number
    playbackRate?: FloatFieldUpdateOperationsInput | number
    serverTimestampMs?: BigIntFieldUpdateOperationsInput | bigint | number
    version?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    members?: WatchPartyMemberUncheckedUpdateManyWithoutPartyNestedInput
  }

  export type WatchPartyMemberCreateManyPartyInput = {
    userId: string
    joinedAt?: Date | string
  }

  export type WatchPartyChatCreateManyPartyInput = {
    id?: string
    senderId: string
    body: string
    idempotencyKey: string
    createdAt?: Date | string
  }

  export type WatchPartyMemberUpdateWithoutPartyInput = {
    userId?: StringFieldUpdateOperationsInput | string
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchPartyMemberUncheckedUpdateWithoutPartyInput = {
    userId?: StringFieldUpdateOperationsInput | string
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchPartyMemberUncheckedUpdateManyWithoutPartyInput = {
    userId?: StringFieldUpdateOperationsInput | string
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchPartyChatUpdateWithoutPartyInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchPartyChatUncheckedUpdateWithoutPartyInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type WatchPartyChatUncheckedUpdateManyWithoutPartyInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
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