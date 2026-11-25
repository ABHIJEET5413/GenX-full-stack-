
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
 * Model LiveStream
 * 
 */
export type LiveStream = $Result.DefaultSelection<Prisma.$LiveStreamPayload>
/**
 * Model LiveChatMessage
 * 
 */
export type LiveChatMessage = $Result.DefaultSelection<Prisma.$LiveChatMessagePayload>
/**
 * Model LiveOperation
 * 
 */
export type LiveOperation = $Result.DefaultSelection<Prisma.$LiveOperationPayload>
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
 * // Fetch zero or more LiveStreams
 * const liveStreams = await prisma.liveStream.findMany()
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
   * // Fetch zero or more LiveStreams
   * const liveStreams = await prisma.liveStream.findMany()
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
   * `prisma.liveStream`: Exposes CRUD operations for the **LiveStream** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more LiveStreams
    * const liveStreams = await prisma.liveStream.findMany()
    * ```
    */
  get liveStream(): Prisma.LiveStreamDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.liveChatMessage`: Exposes CRUD operations for the **LiveChatMessage** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more LiveChatMessages
    * const liveChatMessages = await prisma.liveChatMessage.findMany()
    * ```
    */
  get liveChatMessage(): Prisma.LiveChatMessageDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.liveOperation`: Exposes CRUD operations for the **LiveOperation** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more LiveOperations
    * const liveOperations = await prisma.liveOperation.findMany()
    * ```
    */
  get liveOperation(): Prisma.LiveOperationDelegate<ExtArgs, ClientOptions>;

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
    LiveStream: 'LiveStream',
    LiveChatMessage: 'LiveChatMessage',
    LiveOperation: 'LiveOperation',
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
      modelProps: "liveStream" | "liveChatMessage" | "liveOperation" | "outboxEvent"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      LiveStream: {
        payload: Prisma.$LiveStreamPayload<ExtArgs>
        fields: Prisma.LiveStreamFieldRefs
        operations: {
          findUnique: {
            args: Prisma.LiveStreamFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveStreamPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.LiveStreamFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveStreamPayload>
          }
          findFirst: {
            args: Prisma.LiveStreamFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveStreamPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.LiveStreamFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveStreamPayload>
          }
          findMany: {
            args: Prisma.LiveStreamFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveStreamPayload>[]
          }
          create: {
            args: Prisma.LiveStreamCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveStreamPayload>
          }
          createMany: {
            args: Prisma.LiveStreamCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.LiveStreamCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveStreamPayload>[]
          }
          delete: {
            args: Prisma.LiveStreamDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveStreamPayload>
          }
          update: {
            args: Prisma.LiveStreamUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveStreamPayload>
          }
          deleteMany: {
            args: Prisma.LiveStreamDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.LiveStreamUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.LiveStreamUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveStreamPayload>[]
          }
          upsert: {
            args: Prisma.LiveStreamUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveStreamPayload>
          }
          aggregate: {
            args: Prisma.LiveStreamAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateLiveStream>
          }
          groupBy: {
            args: Prisma.LiveStreamGroupByArgs<ExtArgs>
            result: $Utils.Optional<LiveStreamGroupByOutputType>[]
          }
          count: {
            args: Prisma.LiveStreamCountArgs<ExtArgs>
            result: $Utils.Optional<LiveStreamCountAggregateOutputType> | number
          }
        }
      }
      LiveChatMessage: {
        payload: Prisma.$LiveChatMessagePayload<ExtArgs>
        fields: Prisma.LiveChatMessageFieldRefs
        operations: {
          findUnique: {
            args: Prisma.LiveChatMessageFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveChatMessagePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.LiveChatMessageFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveChatMessagePayload>
          }
          findFirst: {
            args: Prisma.LiveChatMessageFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveChatMessagePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.LiveChatMessageFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveChatMessagePayload>
          }
          findMany: {
            args: Prisma.LiveChatMessageFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveChatMessagePayload>[]
          }
          create: {
            args: Prisma.LiveChatMessageCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveChatMessagePayload>
          }
          createMany: {
            args: Prisma.LiveChatMessageCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.LiveChatMessageCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveChatMessagePayload>[]
          }
          delete: {
            args: Prisma.LiveChatMessageDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveChatMessagePayload>
          }
          update: {
            args: Prisma.LiveChatMessageUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveChatMessagePayload>
          }
          deleteMany: {
            args: Prisma.LiveChatMessageDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.LiveChatMessageUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.LiveChatMessageUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveChatMessagePayload>[]
          }
          upsert: {
            args: Prisma.LiveChatMessageUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveChatMessagePayload>
          }
          aggregate: {
            args: Prisma.LiveChatMessageAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateLiveChatMessage>
          }
          groupBy: {
            args: Prisma.LiveChatMessageGroupByArgs<ExtArgs>
            result: $Utils.Optional<LiveChatMessageGroupByOutputType>[]
          }
          count: {
            args: Prisma.LiveChatMessageCountArgs<ExtArgs>
            result: $Utils.Optional<LiveChatMessageCountAggregateOutputType> | number
          }
        }
      }
      LiveOperation: {
        payload: Prisma.$LiveOperationPayload<ExtArgs>
        fields: Prisma.LiveOperationFieldRefs
        operations: {
          findUnique: {
            args: Prisma.LiveOperationFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveOperationPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.LiveOperationFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveOperationPayload>
          }
          findFirst: {
            args: Prisma.LiveOperationFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveOperationPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.LiveOperationFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveOperationPayload>
          }
          findMany: {
            args: Prisma.LiveOperationFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveOperationPayload>[]
          }
          create: {
            args: Prisma.LiveOperationCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveOperationPayload>
          }
          createMany: {
            args: Prisma.LiveOperationCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.LiveOperationCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveOperationPayload>[]
          }
          delete: {
            args: Prisma.LiveOperationDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveOperationPayload>
          }
          update: {
            args: Prisma.LiveOperationUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveOperationPayload>
          }
          deleteMany: {
            args: Prisma.LiveOperationDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.LiveOperationUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.LiveOperationUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveOperationPayload>[]
          }
          upsert: {
            args: Prisma.LiveOperationUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$LiveOperationPayload>
          }
          aggregate: {
            args: Prisma.LiveOperationAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateLiveOperation>
          }
          groupBy: {
            args: Prisma.LiveOperationGroupByArgs<ExtArgs>
            result: $Utils.Optional<LiveOperationGroupByOutputType>[]
          }
          count: {
            args: Prisma.LiveOperationCountArgs<ExtArgs>
            result: $Utils.Optional<LiveOperationCountAggregateOutputType> | number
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
    liveStream?: LiveStreamOmit
    liveChatMessage?: LiveChatMessageOmit
    liveOperation?: LiveOperationOmit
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
   * Count Type LiveStreamCountOutputType
   */

  export type LiveStreamCountOutputType = {
    chat: number
  }

  export type LiveStreamCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    chat?: boolean | LiveStreamCountOutputTypeCountChatArgs
  }

  // Custom InputTypes
  /**
   * LiveStreamCountOutputType without action
   */
  export type LiveStreamCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveStreamCountOutputType
     */
    select?: LiveStreamCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * LiveStreamCountOutputType without action
   */
  export type LiveStreamCountOutputTypeCountChatArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: LiveChatMessageWhereInput
  }


  /**
   * Models
   */

  /**
   * Model LiveStream
   */

  export type AggregateLiveStream = {
    _count: LiveStreamCountAggregateOutputType | null
    _avg: LiveStreamAvgAggregateOutputType | null
    _sum: LiveStreamSumAggregateOutputType | null
    _min: LiveStreamMinAggregateOutputType | null
    _max: LiveStreamMaxAggregateOutputType | null
  }

  export type LiveStreamAvgAggregateOutputType = {
    viewerCount: number | null
  }

  export type LiveStreamSumAggregateOutputType = {
    viewerCount: number | null
  }

  export type LiveStreamMinAggregateOutputType = {
    id: string | null
    hostId: string | null
    title: string | null
    status: string | null
    livekitRoomName: string | null
    replayUrl: string | null
    viewerCount: number | null
    startedAt: Date | null
    endedAt: Date | null
  }

  export type LiveStreamMaxAggregateOutputType = {
    id: string | null
    hostId: string | null
    title: string | null
    status: string | null
    livekitRoomName: string | null
    replayUrl: string | null
    viewerCount: number | null
    startedAt: Date | null
    endedAt: Date | null
  }

  export type LiveStreamCountAggregateOutputType = {
    id: number
    hostId: number
    title: number
    status: number
    livekitRoomName: number
    replayUrl: number
    viewerCount: number
    startedAt: number
    endedAt: number
    _all: number
  }


  export type LiveStreamAvgAggregateInputType = {
    viewerCount?: true
  }

  export type LiveStreamSumAggregateInputType = {
    viewerCount?: true
  }

  export type LiveStreamMinAggregateInputType = {
    id?: true
    hostId?: true
    title?: true
    status?: true
    livekitRoomName?: true
    replayUrl?: true
    viewerCount?: true
    startedAt?: true
    endedAt?: true
  }

  export type LiveStreamMaxAggregateInputType = {
    id?: true
    hostId?: true
    title?: true
    status?: true
    livekitRoomName?: true
    replayUrl?: true
    viewerCount?: true
    startedAt?: true
    endedAt?: true
  }

  export type LiveStreamCountAggregateInputType = {
    id?: true
    hostId?: true
    title?: true
    status?: true
    livekitRoomName?: true
    replayUrl?: true
    viewerCount?: true
    startedAt?: true
    endedAt?: true
    _all?: true
  }

  export type LiveStreamAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which LiveStream to aggregate.
     */
    where?: LiveStreamWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LiveStreams to fetch.
     */
    orderBy?: LiveStreamOrderByWithRelationInput | LiveStreamOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: LiveStreamWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LiveStreams from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LiveStreams.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned LiveStreams
    **/
    _count?: true | LiveStreamCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: LiveStreamAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: LiveStreamSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: LiveStreamMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: LiveStreamMaxAggregateInputType
  }

  export type GetLiveStreamAggregateType<T extends LiveStreamAggregateArgs> = {
        [P in keyof T & keyof AggregateLiveStream]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateLiveStream[P]>
      : GetScalarType<T[P], AggregateLiveStream[P]>
  }




  export type LiveStreamGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: LiveStreamWhereInput
    orderBy?: LiveStreamOrderByWithAggregationInput | LiveStreamOrderByWithAggregationInput[]
    by: LiveStreamScalarFieldEnum[] | LiveStreamScalarFieldEnum
    having?: LiveStreamScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: LiveStreamCountAggregateInputType | true
    _avg?: LiveStreamAvgAggregateInputType
    _sum?: LiveStreamSumAggregateInputType
    _min?: LiveStreamMinAggregateInputType
    _max?: LiveStreamMaxAggregateInputType
  }

  export type LiveStreamGroupByOutputType = {
    id: string
    hostId: string
    title: string
    status: string
    livekitRoomName: string
    replayUrl: string | null
    viewerCount: number
    startedAt: Date
    endedAt: Date | null
    _count: LiveStreamCountAggregateOutputType | null
    _avg: LiveStreamAvgAggregateOutputType | null
    _sum: LiveStreamSumAggregateOutputType | null
    _min: LiveStreamMinAggregateOutputType | null
    _max: LiveStreamMaxAggregateOutputType | null
  }

  type GetLiveStreamGroupByPayload<T extends LiveStreamGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<LiveStreamGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof LiveStreamGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], LiveStreamGroupByOutputType[P]>
            : GetScalarType<T[P], LiveStreamGroupByOutputType[P]>
        }
      >
    >


  export type LiveStreamSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    hostId?: boolean
    title?: boolean
    status?: boolean
    livekitRoomName?: boolean
    replayUrl?: boolean
    viewerCount?: boolean
    startedAt?: boolean
    endedAt?: boolean
    chat?: boolean | LiveStream$chatArgs<ExtArgs>
    _count?: boolean | LiveStreamCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["liveStream"]>

  export type LiveStreamSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    hostId?: boolean
    title?: boolean
    status?: boolean
    livekitRoomName?: boolean
    replayUrl?: boolean
    viewerCount?: boolean
    startedAt?: boolean
    endedAt?: boolean
  }, ExtArgs["result"]["liveStream"]>

  export type LiveStreamSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    hostId?: boolean
    title?: boolean
    status?: boolean
    livekitRoomName?: boolean
    replayUrl?: boolean
    viewerCount?: boolean
    startedAt?: boolean
    endedAt?: boolean
  }, ExtArgs["result"]["liveStream"]>

  export type LiveStreamSelectScalar = {
    id?: boolean
    hostId?: boolean
    title?: boolean
    status?: boolean
    livekitRoomName?: boolean
    replayUrl?: boolean
    viewerCount?: boolean
    startedAt?: boolean
    endedAt?: boolean
  }

  export type LiveStreamOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "hostId" | "title" | "status" | "livekitRoomName" | "replayUrl" | "viewerCount" | "startedAt" | "endedAt", ExtArgs["result"]["liveStream"]>
  export type LiveStreamInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    chat?: boolean | LiveStream$chatArgs<ExtArgs>
    _count?: boolean | LiveStreamCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type LiveStreamIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type LiveStreamIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $LiveStreamPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "LiveStream"
    objects: {
      chat: Prisma.$LiveChatMessagePayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      hostId: string
      title: string
      status: string
      livekitRoomName: string
      replayUrl: string | null
      viewerCount: number
      startedAt: Date
      endedAt: Date | null
    }, ExtArgs["result"]["liveStream"]>
    composites: {}
  }

  type LiveStreamGetPayload<S extends boolean | null | undefined | LiveStreamDefaultArgs> = $Result.GetResult<Prisma.$LiveStreamPayload, S>

  type LiveStreamCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<LiveStreamFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: LiveStreamCountAggregateInputType | true
    }

  export interface LiveStreamDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['LiveStream'], meta: { name: 'LiveStream' } }
    /**
     * Find zero or one LiveStream that matches the filter.
     * @param {LiveStreamFindUniqueArgs} args - Arguments to find a LiveStream
     * @example
     * // Get one LiveStream
     * const liveStream = await prisma.liveStream.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends LiveStreamFindUniqueArgs>(args: SelectSubset<T, LiveStreamFindUniqueArgs<ExtArgs>>): Prisma__LiveStreamClient<$Result.GetResult<Prisma.$LiveStreamPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one LiveStream that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {LiveStreamFindUniqueOrThrowArgs} args - Arguments to find a LiveStream
     * @example
     * // Get one LiveStream
     * const liveStream = await prisma.liveStream.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends LiveStreamFindUniqueOrThrowArgs>(args: SelectSubset<T, LiveStreamFindUniqueOrThrowArgs<ExtArgs>>): Prisma__LiveStreamClient<$Result.GetResult<Prisma.$LiveStreamPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first LiveStream that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveStreamFindFirstArgs} args - Arguments to find a LiveStream
     * @example
     * // Get one LiveStream
     * const liveStream = await prisma.liveStream.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends LiveStreamFindFirstArgs>(args?: SelectSubset<T, LiveStreamFindFirstArgs<ExtArgs>>): Prisma__LiveStreamClient<$Result.GetResult<Prisma.$LiveStreamPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first LiveStream that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveStreamFindFirstOrThrowArgs} args - Arguments to find a LiveStream
     * @example
     * // Get one LiveStream
     * const liveStream = await prisma.liveStream.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends LiveStreamFindFirstOrThrowArgs>(args?: SelectSubset<T, LiveStreamFindFirstOrThrowArgs<ExtArgs>>): Prisma__LiveStreamClient<$Result.GetResult<Prisma.$LiveStreamPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more LiveStreams that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveStreamFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all LiveStreams
     * const liveStreams = await prisma.liveStream.findMany()
     * 
     * // Get first 10 LiveStreams
     * const liveStreams = await prisma.liveStream.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const liveStreamWithIdOnly = await prisma.liveStream.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends LiveStreamFindManyArgs>(args?: SelectSubset<T, LiveStreamFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$LiveStreamPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a LiveStream.
     * @param {LiveStreamCreateArgs} args - Arguments to create a LiveStream.
     * @example
     * // Create one LiveStream
     * const LiveStream = await prisma.liveStream.create({
     *   data: {
     *     // ... data to create a LiveStream
     *   }
     * })
     * 
     */
    create<T extends LiveStreamCreateArgs>(args: SelectSubset<T, LiveStreamCreateArgs<ExtArgs>>): Prisma__LiveStreamClient<$Result.GetResult<Prisma.$LiveStreamPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many LiveStreams.
     * @param {LiveStreamCreateManyArgs} args - Arguments to create many LiveStreams.
     * @example
     * // Create many LiveStreams
     * const liveStream = await prisma.liveStream.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends LiveStreamCreateManyArgs>(args?: SelectSubset<T, LiveStreamCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many LiveStreams and returns the data saved in the database.
     * @param {LiveStreamCreateManyAndReturnArgs} args - Arguments to create many LiveStreams.
     * @example
     * // Create many LiveStreams
     * const liveStream = await prisma.liveStream.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many LiveStreams and only return the `id`
     * const liveStreamWithIdOnly = await prisma.liveStream.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends LiveStreamCreateManyAndReturnArgs>(args?: SelectSubset<T, LiveStreamCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$LiveStreamPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a LiveStream.
     * @param {LiveStreamDeleteArgs} args - Arguments to delete one LiveStream.
     * @example
     * // Delete one LiveStream
     * const LiveStream = await prisma.liveStream.delete({
     *   where: {
     *     // ... filter to delete one LiveStream
     *   }
     * })
     * 
     */
    delete<T extends LiveStreamDeleteArgs>(args: SelectSubset<T, LiveStreamDeleteArgs<ExtArgs>>): Prisma__LiveStreamClient<$Result.GetResult<Prisma.$LiveStreamPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one LiveStream.
     * @param {LiveStreamUpdateArgs} args - Arguments to update one LiveStream.
     * @example
     * // Update one LiveStream
     * const liveStream = await prisma.liveStream.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends LiveStreamUpdateArgs>(args: SelectSubset<T, LiveStreamUpdateArgs<ExtArgs>>): Prisma__LiveStreamClient<$Result.GetResult<Prisma.$LiveStreamPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more LiveStreams.
     * @param {LiveStreamDeleteManyArgs} args - Arguments to filter LiveStreams to delete.
     * @example
     * // Delete a few LiveStreams
     * const { count } = await prisma.liveStream.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends LiveStreamDeleteManyArgs>(args?: SelectSubset<T, LiveStreamDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more LiveStreams.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveStreamUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many LiveStreams
     * const liveStream = await prisma.liveStream.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends LiveStreamUpdateManyArgs>(args: SelectSubset<T, LiveStreamUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more LiveStreams and returns the data updated in the database.
     * @param {LiveStreamUpdateManyAndReturnArgs} args - Arguments to update many LiveStreams.
     * @example
     * // Update many LiveStreams
     * const liveStream = await prisma.liveStream.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more LiveStreams and only return the `id`
     * const liveStreamWithIdOnly = await prisma.liveStream.updateManyAndReturn({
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
    updateManyAndReturn<T extends LiveStreamUpdateManyAndReturnArgs>(args: SelectSubset<T, LiveStreamUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$LiveStreamPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one LiveStream.
     * @param {LiveStreamUpsertArgs} args - Arguments to update or create a LiveStream.
     * @example
     * // Update or create a LiveStream
     * const liveStream = await prisma.liveStream.upsert({
     *   create: {
     *     // ... data to create a LiveStream
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the LiveStream we want to update
     *   }
     * })
     */
    upsert<T extends LiveStreamUpsertArgs>(args: SelectSubset<T, LiveStreamUpsertArgs<ExtArgs>>): Prisma__LiveStreamClient<$Result.GetResult<Prisma.$LiveStreamPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of LiveStreams.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveStreamCountArgs} args - Arguments to filter LiveStreams to count.
     * @example
     * // Count the number of LiveStreams
     * const count = await prisma.liveStream.count({
     *   where: {
     *     // ... the filter for the LiveStreams we want to count
     *   }
     * })
    **/
    count<T extends LiveStreamCountArgs>(
      args?: Subset<T, LiveStreamCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], LiveStreamCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a LiveStream.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveStreamAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends LiveStreamAggregateArgs>(args: Subset<T, LiveStreamAggregateArgs>): Prisma.PrismaPromise<GetLiveStreamAggregateType<T>>

    /**
     * Group by LiveStream.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveStreamGroupByArgs} args - Group by arguments.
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
      T extends LiveStreamGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: LiveStreamGroupByArgs['orderBy'] }
        : { orderBy?: LiveStreamGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, LiveStreamGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetLiveStreamGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the LiveStream model
   */
  readonly fields: LiveStreamFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for LiveStream.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__LiveStreamClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    chat<T extends LiveStream$chatArgs<ExtArgs> = {}>(args?: Subset<T, LiveStream$chatArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$LiveChatMessagePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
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
   * Fields of the LiveStream model
   */
  interface LiveStreamFieldRefs {
    readonly id: FieldRef<"LiveStream", 'String'>
    readonly hostId: FieldRef<"LiveStream", 'String'>
    readonly title: FieldRef<"LiveStream", 'String'>
    readonly status: FieldRef<"LiveStream", 'String'>
    readonly livekitRoomName: FieldRef<"LiveStream", 'String'>
    readonly replayUrl: FieldRef<"LiveStream", 'String'>
    readonly viewerCount: FieldRef<"LiveStream", 'Int'>
    readonly startedAt: FieldRef<"LiveStream", 'DateTime'>
    readonly endedAt: FieldRef<"LiveStream", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * LiveStream findUnique
   */
  export type LiveStreamFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveStream
     */
    select?: LiveStreamSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveStream
     */
    omit?: LiveStreamOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveStreamInclude<ExtArgs> | null
    /**
     * Filter, which LiveStream to fetch.
     */
    where: LiveStreamWhereUniqueInput
  }

  /**
   * LiveStream findUniqueOrThrow
   */
  export type LiveStreamFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveStream
     */
    select?: LiveStreamSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveStream
     */
    omit?: LiveStreamOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveStreamInclude<ExtArgs> | null
    /**
     * Filter, which LiveStream to fetch.
     */
    where: LiveStreamWhereUniqueInput
  }

  /**
   * LiveStream findFirst
   */
  export type LiveStreamFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveStream
     */
    select?: LiveStreamSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveStream
     */
    omit?: LiveStreamOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveStreamInclude<ExtArgs> | null
    /**
     * Filter, which LiveStream to fetch.
     */
    where?: LiveStreamWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LiveStreams to fetch.
     */
    orderBy?: LiveStreamOrderByWithRelationInput | LiveStreamOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for LiveStreams.
     */
    cursor?: LiveStreamWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LiveStreams from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LiveStreams.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of LiveStreams.
     */
    distinct?: LiveStreamScalarFieldEnum | LiveStreamScalarFieldEnum[]
  }

  /**
   * LiveStream findFirstOrThrow
   */
  export type LiveStreamFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveStream
     */
    select?: LiveStreamSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveStream
     */
    omit?: LiveStreamOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveStreamInclude<ExtArgs> | null
    /**
     * Filter, which LiveStream to fetch.
     */
    where?: LiveStreamWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LiveStreams to fetch.
     */
    orderBy?: LiveStreamOrderByWithRelationInput | LiveStreamOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for LiveStreams.
     */
    cursor?: LiveStreamWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LiveStreams from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LiveStreams.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of LiveStreams.
     */
    distinct?: LiveStreamScalarFieldEnum | LiveStreamScalarFieldEnum[]
  }

  /**
   * LiveStream findMany
   */
  export type LiveStreamFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveStream
     */
    select?: LiveStreamSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveStream
     */
    omit?: LiveStreamOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveStreamInclude<ExtArgs> | null
    /**
     * Filter, which LiveStreams to fetch.
     */
    where?: LiveStreamWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LiveStreams to fetch.
     */
    orderBy?: LiveStreamOrderByWithRelationInput | LiveStreamOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing LiveStreams.
     */
    cursor?: LiveStreamWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LiveStreams from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LiveStreams.
     */
    skip?: number
    distinct?: LiveStreamScalarFieldEnum | LiveStreamScalarFieldEnum[]
  }

  /**
   * LiveStream create
   */
  export type LiveStreamCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveStream
     */
    select?: LiveStreamSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveStream
     */
    omit?: LiveStreamOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveStreamInclude<ExtArgs> | null
    /**
     * The data needed to create a LiveStream.
     */
    data: XOR<LiveStreamCreateInput, LiveStreamUncheckedCreateInput>
  }

  /**
   * LiveStream createMany
   */
  export type LiveStreamCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many LiveStreams.
     */
    data: LiveStreamCreateManyInput | LiveStreamCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * LiveStream createManyAndReturn
   */
  export type LiveStreamCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveStream
     */
    select?: LiveStreamSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the LiveStream
     */
    omit?: LiveStreamOmit<ExtArgs> | null
    /**
     * The data used to create many LiveStreams.
     */
    data: LiveStreamCreateManyInput | LiveStreamCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * LiveStream update
   */
  export type LiveStreamUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveStream
     */
    select?: LiveStreamSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveStream
     */
    omit?: LiveStreamOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveStreamInclude<ExtArgs> | null
    /**
     * The data needed to update a LiveStream.
     */
    data: XOR<LiveStreamUpdateInput, LiveStreamUncheckedUpdateInput>
    /**
     * Choose, which LiveStream to update.
     */
    where: LiveStreamWhereUniqueInput
  }

  /**
   * LiveStream updateMany
   */
  export type LiveStreamUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update LiveStreams.
     */
    data: XOR<LiveStreamUpdateManyMutationInput, LiveStreamUncheckedUpdateManyInput>
    /**
     * Filter which LiveStreams to update
     */
    where?: LiveStreamWhereInput
    /**
     * Limit how many LiveStreams to update.
     */
    limit?: number
  }

  /**
   * LiveStream updateManyAndReturn
   */
  export type LiveStreamUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveStream
     */
    select?: LiveStreamSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the LiveStream
     */
    omit?: LiveStreamOmit<ExtArgs> | null
    /**
     * The data used to update LiveStreams.
     */
    data: XOR<LiveStreamUpdateManyMutationInput, LiveStreamUncheckedUpdateManyInput>
    /**
     * Filter which LiveStreams to update
     */
    where?: LiveStreamWhereInput
    /**
     * Limit how many LiveStreams to update.
     */
    limit?: number
  }

  /**
   * LiveStream upsert
   */
  export type LiveStreamUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveStream
     */
    select?: LiveStreamSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveStream
     */
    omit?: LiveStreamOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveStreamInclude<ExtArgs> | null
    /**
     * The filter to search for the LiveStream to update in case it exists.
     */
    where: LiveStreamWhereUniqueInput
    /**
     * In case the LiveStream found by the `where` argument doesn't exist, create a new LiveStream with this data.
     */
    create: XOR<LiveStreamCreateInput, LiveStreamUncheckedCreateInput>
    /**
     * In case the LiveStream was found with the provided `where` argument, update it with this data.
     */
    update: XOR<LiveStreamUpdateInput, LiveStreamUncheckedUpdateInput>
  }

  /**
   * LiveStream delete
   */
  export type LiveStreamDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveStream
     */
    select?: LiveStreamSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveStream
     */
    omit?: LiveStreamOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveStreamInclude<ExtArgs> | null
    /**
     * Filter which LiveStream to delete.
     */
    where: LiveStreamWhereUniqueInput
  }

  /**
   * LiveStream deleteMany
   */
  export type LiveStreamDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which LiveStreams to delete
     */
    where?: LiveStreamWhereInput
    /**
     * Limit how many LiveStreams to delete.
     */
    limit?: number
  }

  /**
   * LiveStream.chat
   */
  export type LiveStream$chatArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveChatMessage
     */
    select?: LiveChatMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveChatMessage
     */
    omit?: LiveChatMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveChatMessageInclude<ExtArgs> | null
    where?: LiveChatMessageWhereInput
    orderBy?: LiveChatMessageOrderByWithRelationInput | LiveChatMessageOrderByWithRelationInput[]
    cursor?: LiveChatMessageWhereUniqueInput
    take?: number
    skip?: number
    distinct?: LiveChatMessageScalarFieldEnum | LiveChatMessageScalarFieldEnum[]
  }

  /**
   * LiveStream without action
   */
  export type LiveStreamDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveStream
     */
    select?: LiveStreamSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveStream
     */
    omit?: LiveStreamOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveStreamInclude<ExtArgs> | null
  }


  /**
   * Model LiveChatMessage
   */

  export type AggregateLiveChatMessage = {
    _count: LiveChatMessageCountAggregateOutputType | null
    _min: LiveChatMessageMinAggregateOutputType | null
    _max: LiveChatMessageMaxAggregateOutputType | null
  }

  export type LiveChatMessageMinAggregateOutputType = {
    id: string | null
    streamId: string | null
    senderId: string | null
    body: string | null
    idempotencyKey: string | null
    createdAt: Date | null
  }

  export type LiveChatMessageMaxAggregateOutputType = {
    id: string | null
    streamId: string | null
    senderId: string | null
    body: string | null
    idempotencyKey: string | null
    createdAt: Date | null
  }

  export type LiveChatMessageCountAggregateOutputType = {
    id: number
    streamId: number
    senderId: number
    body: number
    idempotencyKey: number
    createdAt: number
    _all: number
  }


  export type LiveChatMessageMinAggregateInputType = {
    id?: true
    streamId?: true
    senderId?: true
    body?: true
    idempotencyKey?: true
    createdAt?: true
  }

  export type LiveChatMessageMaxAggregateInputType = {
    id?: true
    streamId?: true
    senderId?: true
    body?: true
    idempotencyKey?: true
    createdAt?: true
  }

  export type LiveChatMessageCountAggregateInputType = {
    id?: true
    streamId?: true
    senderId?: true
    body?: true
    idempotencyKey?: true
    createdAt?: true
    _all?: true
  }

  export type LiveChatMessageAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which LiveChatMessage to aggregate.
     */
    where?: LiveChatMessageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LiveChatMessages to fetch.
     */
    orderBy?: LiveChatMessageOrderByWithRelationInput | LiveChatMessageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: LiveChatMessageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LiveChatMessages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LiveChatMessages.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned LiveChatMessages
    **/
    _count?: true | LiveChatMessageCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: LiveChatMessageMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: LiveChatMessageMaxAggregateInputType
  }

  export type GetLiveChatMessageAggregateType<T extends LiveChatMessageAggregateArgs> = {
        [P in keyof T & keyof AggregateLiveChatMessage]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateLiveChatMessage[P]>
      : GetScalarType<T[P], AggregateLiveChatMessage[P]>
  }




  export type LiveChatMessageGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: LiveChatMessageWhereInput
    orderBy?: LiveChatMessageOrderByWithAggregationInput | LiveChatMessageOrderByWithAggregationInput[]
    by: LiveChatMessageScalarFieldEnum[] | LiveChatMessageScalarFieldEnum
    having?: LiveChatMessageScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: LiveChatMessageCountAggregateInputType | true
    _min?: LiveChatMessageMinAggregateInputType
    _max?: LiveChatMessageMaxAggregateInputType
  }

  export type LiveChatMessageGroupByOutputType = {
    id: string
    streamId: string
    senderId: string
    body: string
    idempotencyKey: string
    createdAt: Date
    _count: LiveChatMessageCountAggregateOutputType | null
    _min: LiveChatMessageMinAggregateOutputType | null
    _max: LiveChatMessageMaxAggregateOutputType | null
  }

  type GetLiveChatMessageGroupByPayload<T extends LiveChatMessageGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<LiveChatMessageGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof LiveChatMessageGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], LiveChatMessageGroupByOutputType[P]>
            : GetScalarType<T[P], LiveChatMessageGroupByOutputType[P]>
        }
      >
    >


  export type LiveChatMessageSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    streamId?: boolean
    senderId?: boolean
    body?: boolean
    idempotencyKey?: boolean
    createdAt?: boolean
    stream?: boolean | LiveStreamDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["liveChatMessage"]>

  export type LiveChatMessageSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    streamId?: boolean
    senderId?: boolean
    body?: boolean
    idempotencyKey?: boolean
    createdAt?: boolean
    stream?: boolean | LiveStreamDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["liveChatMessage"]>

  export type LiveChatMessageSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    streamId?: boolean
    senderId?: boolean
    body?: boolean
    idempotencyKey?: boolean
    createdAt?: boolean
    stream?: boolean | LiveStreamDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["liveChatMessage"]>

  export type LiveChatMessageSelectScalar = {
    id?: boolean
    streamId?: boolean
    senderId?: boolean
    body?: boolean
    idempotencyKey?: boolean
    createdAt?: boolean
  }

  export type LiveChatMessageOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "streamId" | "senderId" | "body" | "idempotencyKey" | "createdAt", ExtArgs["result"]["liveChatMessage"]>
  export type LiveChatMessageInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    stream?: boolean | LiveStreamDefaultArgs<ExtArgs>
  }
  export type LiveChatMessageIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    stream?: boolean | LiveStreamDefaultArgs<ExtArgs>
  }
  export type LiveChatMessageIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    stream?: boolean | LiveStreamDefaultArgs<ExtArgs>
  }

  export type $LiveChatMessagePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "LiveChatMessage"
    objects: {
      stream: Prisma.$LiveStreamPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      streamId: string
      senderId: string
      body: string
      idempotencyKey: string
      createdAt: Date
    }, ExtArgs["result"]["liveChatMessage"]>
    composites: {}
  }

  type LiveChatMessageGetPayload<S extends boolean | null | undefined | LiveChatMessageDefaultArgs> = $Result.GetResult<Prisma.$LiveChatMessagePayload, S>

  type LiveChatMessageCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<LiveChatMessageFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: LiveChatMessageCountAggregateInputType | true
    }

  export interface LiveChatMessageDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['LiveChatMessage'], meta: { name: 'LiveChatMessage' } }
    /**
     * Find zero or one LiveChatMessage that matches the filter.
     * @param {LiveChatMessageFindUniqueArgs} args - Arguments to find a LiveChatMessage
     * @example
     * // Get one LiveChatMessage
     * const liveChatMessage = await prisma.liveChatMessage.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends LiveChatMessageFindUniqueArgs>(args: SelectSubset<T, LiveChatMessageFindUniqueArgs<ExtArgs>>): Prisma__LiveChatMessageClient<$Result.GetResult<Prisma.$LiveChatMessagePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one LiveChatMessage that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {LiveChatMessageFindUniqueOrThrowArgs} args - Arguments to find a LiveChatMessage
     * @example
     * // Get one LiveChatMessage
     * const liveChatMessage = await prisma.liveChatMessage.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends LiveChatMessageFindUniqueOrThrowArgs>(args: SelectSubset<T, LiveChatMessageFindUniqueOrThrowArgs<ExtArgs>>): Prisma__LiveChatMessageClient<$Result.GetResult<Prisma.$LiveChatMessagePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first LiveChatMessage that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveChatMessageFindFirstArgs} args - Arguments to find a LiveChatMessage
     * @example
     * // Get one LiveChatMessage
     * const liveChatMessage = await prisma.liveChatMessage.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends LiveChatMessageFindFirstArgs>(args?: SelectSubset<T, LiveChatMessageFindFirstArgs<ExtArgs>>): Prisma__LiveChatMessageClient<$Result.GetResult<Prisma.$LiveChatMessagePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first LiveChatMessage that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveChatMessageFindFirstOrThrowArgs} args - Arguments to find a LiveChatMessage
     * @example
     * // Get one LiveChatMessage
     * const liveChatMessage = await prisma.liveChatMessage.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends LiveChatMessageFindFirstOrThrowArgs>(args?: SelectSubset<T, LiveChatMessageFindFirstOrThrowArgs<ExtArgs>>): Prisma__LiveChatMessageClient<$Result.GetResult<Prisma.$LiveChatMessagePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more LiveChatMessages that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveChatMessageFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all LiveChatMessages
     * const liveChatMessages = await prisma.liveChatMessage.findMany()
     * 
     * // Get first 10 LiveChatMessages
     * const liveChatMessages = await prisma.liveChatMessage.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const liveChatMessageWithIdOnly = await prisma.liveChatMessage.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends LiveChatMessageFindManyArgs>(args?: SelectSubset<T, LiveChatMessageFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$LiveChatMessagePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a LiveChatMessage.
     * @param {LiveChatMessageCreateArgs} args - Arguments to create a LiveChatMessage.
     * @example
     * // Create one LiveChatMessage
     * const LiveChatMessage = await prisma.liveChatMessage.create({
     *   data: {
     *     // ... data to create a LiveChatMessage
     *   }
     * })
     * 
     */
    create<T extends LiveChatMessageCreateArgs>(args: SelectSubset<T, LiveChatMessageCreateArgs<ExtArgs>>): Prisma__LiveChatMessageClient<$Result.GetResult<Prisma.$LiveChatMessagePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many LiveChatMessages.
     * @param {LiveChatMessageCreateManyArgs} args - Arguments to create many LiveChatMessages.
     * @example
     * // Create many LiveChatMessages
     * const liveChatMessage = await prisma.liveChatMessage.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends LiveChatMessageCreateManyArgs>(args?: SelectSubset<T, LiveChatMessageCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many LiveChatMessages and returns the data saved in the database.
     * @param {LiveChatMessageCreateManyAndReturnArgs} args - Arguments to create many LiveChatMessages.
     * @example
     * // Create many LiveChatMessages
     * const liveChatMessage = await prisma.liveChatMessage.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many LiveChatMessages and only return the `id`
     * const liveChatMessageWithIdOnly = await prisma.liveChatMessage.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends LiveChatMessageCreateManyAndReturnArgs>(args?: SelectSubset<T, LiveChatMessageCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$LiveChatMessagePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a LiveChatMessage.
     * @param {LiveChatMessageDeleteArgs} args - Arguments to delete one LiveChatMessage.
     * @example
     * // Delete one LiveChatMessage
     * const LiveChatMessage = await prisma.liveChatMessage.delete({
     *   where: {
     *     // ... filter to delete one LiveChatMessage
     *   }
     * })
     * 
     */
    delete<T extends LiveChatMessageDeleteArgs>(args: SelectSubset<T, LiveChatMessageDeleteArgs<ExtArgs>>): Prisma__LiveChatMessageClient<$Result.GetResult<Prisma.$LiveChatMessagePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one LiveChatMessage.
     * @param {LiveChatMessageUpdateArgs} args - Arguments to update one LiveChatMessage.
     * @example
     * // Update one LiveChatMessage
     * const liveChatMessage = await prisma.liveChatMessage.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends LiveChatMessageUpdateArgs>(args: SelectSubset<T, LiveChatMessageUpdateArgs<ExtArgs>>): Prisma__LiveChatMessageClient<$Result.GetResult<Prisma.$LiveChatMessagePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more LiveChatMessages.
     * @param {LiveChatMessageDeleteManyArgs} args - Arguments to filter LiveChatMessages to delete.
     * @example
     * // Delete a few LiveChatMessages
     * const { count } = await prisma.liveChatMessage.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends LiveChatMessageDeleteManyArgs>(args?: SelectSubset<T, LiveChatMessageDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more LiveChatMessages.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveChatMessageUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many LiveChatMessages
     * const liveChatMessage = await prisma.liveChatMessage.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends LiveChatMessageUpdateManyArgs>(args: SelectSubset<T, LiveChatMessageUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more LiveChatMessages and returns the data updated in the database.
     * @param {LiveChatMessageUpdateManyAndReturnArgs} args - Arguments to update many LiveChatMessages.
     * @example
     * // Update many LiveChatMessages
     * const liveChatMessage = await prisma.liveChatMessage.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more LiveChatMessages and only return the `id`
     * const liveChatMessageWithIdOnly = await prisma.liveChatMessage.updateManyAndReturn({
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
    updateManyAndReturn<T extends LiveChatMessageUpdateManyAndReturnArgs>(args: SelectSubset<T, LiveChatMessageUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$LiveChatMessagePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one LiveChatMessage.
     * @param {LiveChatMessageUpsertArgs} args - Arguments to update or create a LiveChatMessage.
     * @example
     * // Update or create a LiveChatMessage
     * const liveChatMessage = await prisma.liveChatMessage.upsert({
     *   create: {
     *     // ... data to create a LiveChatMessage
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the LiveChatMessage we want to update
     *   }
     * })
     */
    upsert<T extends LiveChatMessageUpsertArgs>(args: SelectSubset<T, LiveChatMessageUpsertArgs<ExtArgs>>): Prisma__LiveChatMessageClient<$Result.GetResult<Prisma.$LiveChatMessagePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of LiveChatMessages.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveChatMessageCountArgs} args - Arguments to filter LiveChatMessages to count.
     * @example
     * // Count the number of LiveChatMessages
     * const count = await prisma.liveChatMessage.count({
     *   where: {
     *     // ... the filter for the LiveChatMessages we want to count
     *   }
     * })
    **/
    count<T extends LiveChatMessageCountArgs>(
      args?: Subset<T, LiveChatMessageCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], LiveChatMessageCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a LiveChatMessage.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveChatMessageAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends LiveChatMessageAggregateArgs>(args: Subset<T, LiveChatMessageAggregateArgs>): Prisma.PrismaPromise<GetLiveChatMessageAggregateType<T>>

    /**
     * Group by LiveChatMessage.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveChatMessageGroupByArgs} args - Group by arguments.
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
      T extends LiveChatMessageGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: LiveChatMessageGroupByArgs['orderBy'] }
        : { orderBy?: LiveChatMessageGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, LiveChatMessageGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetLiveChatMessageGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the LiveChatMessage model
   */
  readonly fields: LiveChatMessageFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for LiveChatMessage.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__LiveChatMessageClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    stream<T extends LiveStreamDefaultArgs<ExtArgs> = {}>(args?: Subset<T, LiveStreamDefaultArgs<ExtArgs>>): Prisma__LiveStreamClient<$Result.GetResult<Prisma.$LiveStreamPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the LiveChatMessage model
   */
  interface LiveChatMessageFieldRefs {
    readonly id: FieldRef<"LiveChatMessage", 'String'>
    readonly streamId: FieldRef<"LiveChatMessage", 'String'>
    readonly senderId: FieldRef<"LiveChatMessage", 'String'>
    readonly body: FieldRef<"LiveChatMessage", 'String'>
    readonly idempotencyKey: FieldRef<"LiveChatMessage", 'String'>
    readonly createdAt: FieldRef<"LiveChatMessage", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * LiveChatMessage findUnique
   */
  export type LiveChatMessageFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveChatMessage
     */
    select?: LiveChatMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveChatMessage
     */
    omit?: LiveChatMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveChatMessageInclude<ExtArgs> | null
    /**
     * Filter, which LiveChatMessage to fetch.
     */
    where: LiveChatMessageWhereUniqueInput
  }

  /**
   * LiveChatMessage findUniqueOrThrow
   */
  export type LiveChatMessageFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveChatMessage
     */
    select?: LiveChatMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveChatMessage
     */
    omit?: LiveChatMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveChatMessageInclude<ExtArgs> | null
    /**
     * Filter, which LiveChatMessage to fetch.
     */
    where: LiveChatMessageWhereUniqueInput
  }

  /**
   * LiveChatMessage findFirst
   */
  export type LiveChatMessageFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveChatMessage
     */
    select?: LiveChatMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveChatMessage
     */
    omit?: LiveChatMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveChatMessageInclude<ExtArgs> | null
    /**
     * Filter, which LiveChatMessage to fetch.
     */
    where?: LiveChatMessageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LiveChatMessages to fetch.
     */
    orderBy?: LiveChatMessageOrderByWithRelationInput | LiveChatMessageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for LiveChatMessages.
     */
    cursor?: LiveChatMessageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LiveChatMessages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LiveChatMessages.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of LiveChatMessages.
     */
    distinct?: LiveChatMessageScalarFieldEnum | LiveChatMessageScalarFieldEnum[]
  }

  /**
   * LiveChatMessage findFirstOrThrow
   */
  export type LiveChatMessageFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveChatMessage
     */
    select?: LiveChatMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveChatMessage
     */
    omit?: LiveChatMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveChatMessageInclude<ExtArgs> | null
    /**
     * Filter, which LiveChatMessage to fetch.
     */
    where?: LiveChatMessageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LiveChatMessages to fetch.
     */
    orderBy?: LiveChatMessageOrderByWithRelationInput | LiveChatMessageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for LiveChatMessages.
     */
    cursor?: LiveChatMessageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LiveChatMessages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LiveChatMessages.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of LiveChatMessages.
     */
    distinct?: LiveChatMessageScalarFieldEnum | LiveChatMessageScalarFieldEnum[]
  }

  /**
   * LiveChatMessage findMany
   */
  export type LiveChatMessageFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveChatMessage
     */
    select?: LiveChatMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveChatMessage
     */
    omit?: LiveChatMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveChatMessageInclude<ExtArgs> | null
    /**
     * Filter, which LiveChatMessages to fetch.
     */
    where?: LiveChatMessageWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LiveChatMessages to fetch.
     */
    orderBy?: LiveChatMessageOrderByWithRelationInput | LiveChatMessageOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing LiveChatMessages.
     */
    cursor?: LiveChatMessageWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LiveChatMessages from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LiveChatMessages.
     */
    skip?: number
    distinct?: LiveChatMessageScalarFieldEnum | LiveChatMessageScalarFieldEnum[]
  }

  /**
   * LiveChatMessage create
   */
  export type LiveChatMessageCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveChatMessage
     */
    select?: LiveChatMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveChatMessage
     */
    omit?: LiveChatMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveChatMessageInclude<ExtArgs> | null
    /**
     * The data needed to create a LiveChatMessage.
     */
    data: XOR<LiveChatMessageCreateInput, LiveChatMessageUncheckedCreateInput>
  }

  /**
   * LiveChatMessage createMany
   */
  export type LiveChatMessageCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many LiveChatMessages.
     */
    data: LiveChatMessageCreateManyInput | LiveChatMessageCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * LiveChatMessage createManyAndReturn
   */
  export type LiveChatMessageCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveChatMessage
     */
    select?: LiveChatMessageSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the LiveChatMessage
     */
    omit?: LiveChatMessageOmit<ExtArgs> | null
    /**
     * The data used to create many LiveChatMessages.
     */
    data: LiveChatMessageCreateManyInput | LiveChatMessageCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveChatMessageIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * LiveChatMessage update
   */
  export type LiveChatMessageUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveChatMessage
     */
    select?: LiveChatMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveChatMessage
     */
    omit?: LiveChatMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveChatMessageInclude<ExtArgs> | null
    /**
     * The data needed to update a LiveChatMessage.
     */
    data: XOR<LiveChatMessageUpdateInput, LiveChatMessageUncheckedUpdateInput>
    /**
     * Choose, which LiveChatMessage to update.
     */
    where: LiveChatMessageWhereUniqueInput
  }

  /**
   * LiveChatMessage updateMany
   */
  export type LiveChatMessageUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update LiveChatMessages.
     */
    data: XOR<LiveChatMessageUpdateManyMutationInput, LiveChatMessageUncheckedUpdateManyInput>
    /**
     * Filter which LiveChatMessages to update
     */
    where?: LiveChatMessageWhereInput
    /**
     * Limit how many LiveChatMessages to update.
     */
    limit?: number
  }

  /**
   * LiveChatMessage updateManyAndReturn
   */
  export type LiveChatMessageUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveChatMessage
     */
    select?: LiveChatMessageSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the LiveChatMessage
     */
    omit?: LiveChatMessageOmit<ExtArgs> | null
    /**
     * The data used to update LiveChatMessages.
     */
    data: XOR<LiveChatMessageUpdateManyMutationInput, LiveChatMessageUncheckedUpdateManyInput>
    /**
     * Filter which LiveChatMessages to update
     */
    where?: LiveChatMessageWhereInput
    /**
     * Limit how many LiveChatMessages to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveChatMessageIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * LiveChatMessage upsert
   */
  export type LiveChatMessageUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveChatMessage
     */
    select?: LiveChatMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveChatMessage
     */
    omit?: LiveChatMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveChatMessageInclude<ExtArgs> | null
    /**
     * The filter to search for the LiveChatMessage to update in case it exists.
     */
    where: LiveChatMessageWhereUniqueInput
    /**
     * In case the LiveChatMessage found by the `where` argument doesn't exist, create a new LiveChatMessage with this data.
     */
    create: XOR<LiveChatMessageCreateInput, LiveChatMessageUncheckedCreateInput>
    /**
     * In case the LiveChatMessage was found with the provided `where` argument, update it with this data.
     */
    update: XOR<LiveChatMessageUpdateInput, LiveChatMessageUncheckedUpdateInput>
  }

  /**
   * LiveChatMessage delete
   */
  export type LiveChatMessageDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveChatMessage
     */
    select?: LiveChatMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveChatMessage
     */
    omit?: LiveChatMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveChatMessageInclude<ExtArgs> | null
    /**
     * Filter which LiveChatMessage to delete.
     */
    where: LiveChatMessageWhereUniqueInput
  }

  /**
   * LiveChatMessage deleteMany
   */
  export type LiveChatMessageDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which LiveChatMessages to delete
     */
    where?: LiveChatMessageWhereInput
    /**
     * Limit how many LiveChatMessages to delete.
     */
    limit?: number
  }

  /**
   * LiveChatMessage without action
   */
  export type LiveChatMessageDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveChatMessage
     */
    select?: LiveChatMessageSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveChatMessage
     */
    omit?: LiveChatMessageOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: LiveChatMessageInclude<ExtArgs> | null
  }


  /**
   * Model LiveOperation
   */

  export type AggregateLiveOperation = {
    _count: LiveOperationCountAggregateOutputType | null
    _min: LiveOperationMinAggregateOutputType | null
    _max: LiveOperationMaxAggregateOutputType | null
  }

  export type LiveOperationMinAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    streamId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type LiveOperationMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    streamId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type LiveOperationCountAggregateOutputType = {
    id: number
    userId: number
    idempotencyKey: number
    streamId: number
    action: number
    createdAt: number
    _all: number
  }


  export type LiveOperationMinAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    streamId?: true
    action?: true
    createdAt?: true
  }

  export type LiveOperationMaxAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    streamId?: true
    action?: true
    createdAt?: true
  }

  export type LiveOperationCountAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    streamId?: true
    action?: true
    createdAt?: true
    _all?: true
  }

  export type LiveOperationAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which LiveOperation to aggregate.
     */
    where?: LiveOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LiveOperations to fetch.
     */
    orderBy?: LiveOperationOrderByWithRelationInput | LiveOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: LiveOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LiveOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LiveOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned LiveOperations
    **/
    _count?: true | LiveOperationCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: LiveOperationMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: LiveOperationMaxAggregateInputType
  }

  export type GetLiveOperationAggregateType<T extends LiveOperationAggregateArgs> = {
        [P in keyof T & keyof AggregateLiveOperation]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateLiveOperation[P]>
      : GetScalarType<T[P], AggregateLiveOperation[P]>
  }




  export type LiveOperationGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: LiveOperationWhereInput
    orderBy?: LiveOperationOrderByWithAggregationInput | LiveOperationOrderByWithAggregationInput[]
    by: LiveOperationScalarFieldEnum[] | LiveOperationScalarFieldEnum
    having?: LiveOperationScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: LiveOperationCountAggregateInputType | true
    _min?: LiveOperationMinAggregateInputType
    _max?: LiveOperationMaxAggregateInputType
  }

  export type LiveOperationGroupByOutputType = {
    id: string
    userId: string
    idempotencyKey: string
    streamId: string
    action: string
    createdAt: Date
    _count: LiveOperationCountAggregateOutputType | null
    _min: LiveOperationMinAggregateOutputType | null
    _max: LiveOperationMaxAggregateOutputType | null
  }

  type GetLiveOperationGroupByPayload<T extends LiveOperationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<LiveOperationGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof LiveOperationGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], LiveOperationGroupByOutputType[P]>
            : GetScalarType<T[P], LiveOperationGroupByOutputType[P]>
        }
      >
    >


  export type LiveOperationSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    streamId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["liveOperation"]>

  export type LiveOperationSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    streamId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["liveOperation"]>

  export type LiveOperationSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    streamId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["liveOperation"]>

  export type LiveOperationSelectScalar = {
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    streamId?: boolean
    action?: boolean
    createdAt?: boolean
  }

  export type LiveOperationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "idempotencyKey" | "streamId" | "action" | "createdAt", ExtArgs["result"]["liveOperation"]>

  export type $LiveOperationPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "LiveOperation"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      idempotencyKey: string
      streamId: string
      action: string
      createdAt: Date
    }, ExtArgs["result"]["liveOperation"]>
    composites: {}
  }

  type LiveOperationGetPayload<S extends boolean | null | undefined | LiveOperationDefaultArgs> = $Result.GetResult<Prisma.$LiveOperationPayload, S>

  type LiveOperationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<LiveOperationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: LiveOperationCountAggregateInputType | true
    }

  export interface LiveOperationDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['LiveOperation'], meta: { name: 'LiveOperation' } }
    /**
     * Find zero or one LiveOperation that matches the filter.
     * @param {LiveOperationFindUniqueArgs} args - Arguments to find a LiveOperation
     * @example
     * // Get one LiveOperation
     * const liveOperation = await prisma.liveOperation.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends LiveOperationFindUniqueArgs>(args: SelectSubset<T, LiveOperationFindUniqueArgs<ExtArgs>>): Prisma__LiveOperationClient<$Result.GetResult<Prisma.$LiveOperationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one LiveOperation that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {LiveOperationFindUniqueOrThrowArgs} args - Arguments to find a LiveOperation
     * @example
     * // Get one LiveOperation
     * const liveOperation = await prisma.liveOperation.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends LiveOperationFindUniqueOrThrowArgs>(args: SelectSubset<T, LiveOperationFindUniqueOrThrowArgs<ExtArgs>>): Prisma__LiveOperationClient<$Result.GetResult<Prisma.$LiveOperationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first LiveOperation that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveOperationFindFirstArgs} args - Arguments to find a LiveOperation
     * @example
     * // Get one LiveOperation
     * const liveOperation = await prisma.liveOperation.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends LiveOperationFindFirstArgs>(args?: SelectSubset<T, LiveOperationFindFirstArgs<ExtArgs>>): Prisma__LiveOperationClient<$Result.GetResult<Prisma.$LiveOperationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first LiveOperation that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveOperationFindFirstOrThrowArgs} args - Arguments to find a LiveOperation
     * @example
     * // Get one LiveOperation
     * const liveOperation = await prisma.liveOperation.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends LiveOperationFindFirstOrThrowArgs>(args?: SelectSubset<T, LiveOperationFindFirstOrThrowArgs<ExtArgs>>): Prisma__LiveOperationClient<$Result.GetResult<Prisma.$LiveOperationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more LiveOperations that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveOperationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all LiveOperations
     * const liveOperations = await prisma.liveOperation.findMany()
     * 
     * // Get first 10 LiveOperations
     * const liveOperations = await prisma.liveOperation.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const liveOperationWithIdOnly = await prisma.liveOperation.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends LiveOperationFindManyArgs>(args?: SelectSubset<T, LiveOperationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$LiveOperationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a LiveOperation.
     * @param {LiveOperationCreateArgs} args - Arguments to create a LiveOperation.
     * @example
     * // Create one LiveOperation
     * const LiveOperation = await prisma.liveOperation.create({
     *   data: {
     *     // ... data to create a LiveOperation
     *   }
     * })
     * 
     */
    create<T extends LiveOperationCreateArgs>(args: SelectSubset<T, LiveOperationCreateArgs<ExtArgs>>): Prisma__LiveOperationClient<$Result.GetResult<Prisma.$LiveOperationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many LiveOperations.
     * @param {LiveOperationCreateManyArgs} args - Arguments to create many LiveOperations.
     * @example
     * // Create many LiveOperations
     * const liveOperation = await prisma.liveOperation.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends LiveOperationCreateManyArgs>(args?: SelectSubset<T, LiveOperationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many LiveOperations and returns the data saved in the database.
     * @param {LiveOperationCreateManyAndReturnArgs} args - Arguments to create many LiveOperations.
     * @example
     * // Create many LiveOperations
     * const liveOperation = await prisma.liveOperation.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many LiveOperations and only return the `id`
     * const liveOperationWithIdOnly = await prisma.liveOperation.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends LiveOperationCreateManyAndReturnArgs>(args?: SelectSubset<T, LiveOperationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$LiveOperationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a LiveOperation.
     * @param {LiveOperationDeleteArgs} args - Arguments to delete one LiveOperation.
     * @example
     * // Delete one LiveOperation
     * const LiveOperation = await prisma.liveOperation.delete({
     *   where: {
     *     // ... filter to delete one LiveOperation
     *   }
     * })
     * 
     */
    delete<T extends LiveOperationDeleteArgs>(args: SelectSubset<T, LiveOperationDeleteArgs<ExtArgs>>): Prisma__LiveOperationClient<$Result.GetResult<Prisma.$LiveOperationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one LiveOperation.
     * @param {LiveOperationUpdateArgs} args - Arguments to update one LiveOperation.
     * @example
     * // Update one LiveOperation
     * const liveOperation = await prisma.liveOperation.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends LiveOperationUpdateArgs>(args: SelectSubset<T, LiveOperationUpdateArgs<ExtArgs>>): Prisma__LiveOperationClient<$Result.GetResult<Prisma.$LiveOperationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more LiveOperations.
     * @param {LiveOperationDeleteManyArgs} args - Arguments to filter LiveOperations to delete.
     * @example
     * // Delete a few LiveOperations
     * const { count } = await prisma.liveOperation.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends LiveOperationDeleteManyArgs>(args?: SelectSubset<T, LiveOperationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more LiveOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveOperationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many LiveOperations
     * const liveOperation = await prisma.liveOperation.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends LiveOperationUpdateManyArgs>(args: SelectSubset<T, LiveOperationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more LiveOperations and returns the data updated in the database.
     * @param {LiveOperationUpdateManyAndReturnArgs} args - Arguments to update many LiveOperations.
     * @example
     * // Update many LiveOperations
     * const liveOperation = await prisma.liveOperation.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more LiveOperations and only return the `id`
     * const liveOperationWithIdOnly = await prisma.liveOperation.updateManyAndReturn({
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
    updateManyAndReturn<T extends LiveOperationUpdateManyAndReturnArgs>(args: SelectSubset<T, LiveOperationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$LiveOperationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one LiveOperation.
     * @param {LiveOperationUpsertArgs} args - Arguments to update or create a LiveOperation.
     * @example
     * // Update or create a LiveOperation
     * const liveOperation = await prisma.liveOperation.upsert({
     *   create: {
     *     // ... data to create a LiveOperation
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the LiveOperation we want to update
     *   }
     * })
     */
    upsert<T extends LiveOperationUpsertArgs>(args: SelectSubset<T, LiveOperationUpsertArgs<ExtArgs>>): Prisma__LiveOperationClient<$Result.GetResult<Prisma.$LiveOperationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of LiveOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveOperationCountArgs} args - Arguments to filter LiveOperations to count.
     * @example
     * // Count the number of LiveOperations
     * const count = await prisma.liveOperation.count({
     *   where: {
     *     // ... the filter for the LiveOperations we want to count
     *   }
     * })
    **/
    count<T extends LiveOperationCountArgs>(
      args?: Subset<T, LiveOperationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], LiveOperationCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a LiveOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveOperationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends LiveOperationAggregateArgs>(args: Subset<T, LiveOperationAggregateArgs>): Prisma.PrismaPromise<GetLiveOperationAggregateType<T>>

    /**
     * Group by LiveOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {LiveOperationGroupByArgs} args - Group by arguments.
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
      T extends LiveOperationGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: LiveOperationGroupByArgs['orderBy'] }
        : { orderBy?: LiveOperationGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, LiveOperationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetLiveOperationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the LiveOperation model
   */
  readonly fields: LiveOperationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for LiveOperation.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__LiveOperationClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the LiveOperation model
   */
  interface LiveOperationFieldRefs {
    readonly id: FieldRef<"LiveOperation", 'String'>
    readonly userId: FieldRef<"LiveOperation", 'String'>
    readonly idempotencyKey: FieldRef<"LiveOperation", 'String'>
    readonly streamId: FieldRef<"LiveOperation", 'String'>
    readonly action: FieldRef<"LiveOperation", 'String'>
    readonly createdAt: FieldRef<"LiveOperation", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * LiveOperation findUnique
   */
  export type LiveOperationFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveOperation
     */
    select?: LiveOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveOperation
     */
    omit?: LiveOperationOmit<ExtArgs> | null
    /**
     * Filter, which LiveOperation to fetch.
     */
    where: LiveOperationWhereUniqueInput
  }

  /**
   * LiveOperation findUniqueOrThrow
   */
  export type LiveOperationFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveOperation
     */
    select?: LiveOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveOperation
     */
    omit?: LiveOperationOmit<ExtArgs> | null
    /**
     * Filter, which LiveOperation to fetch.
     */
    where: LiveOperationWhereUniqueInput
  }

  /**
   * LiveOperation findFirst
   */
  export type LiveOperationFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveOperation
     */
    select?: LiveOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveOperation
     */
    omit?: LiveOperationOmit<ExtArgs> | null
    /**
     * Filter, which LiveOperation to fetch.
     */
    where?: LiveOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LiveOperations to fetch.
     */
    orderBy?: LiveOperationOrderByWithRelationInput | LiveOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for LiveOperations.
     */
    cursor?: LiveOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LiveOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LiveOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of LiveOperations.
     */
    distinct?: LiveOperationScalarFieldEnum | LiveOperationScalarFieldEnum[]
  }

  /**
   * LiveOperation findFirstOrThrow
   */
  export type LiveOperationFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveOperation
     */
    select?: LiveOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveOperation
     */
    omit?: LiveOperationOmit<ExtArgs> | null
    /**
     * Filter, which LiveOperation to fetch.
     */
    where?: LiveOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LiveOperations to fetch.
     */
    orderBy?: LiveOperationOrderByWithRelationInput | LiveOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for LiveOperations.
     */
    cursor?: LiveOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LiveOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LiveOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of LiveOperations.
     */
    distinct?: LiveOperationScalarFieldEnum | LiveOperationScalarFieldEnum[]
  }

  /**
   * LiveOperation findMany
   */
  export type LiveOperationFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveOperation
     */
    select?: LiveOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveOperation
     */
    omit?: LiveOperationOmit<ExtArgs> | null
    /**
     * Filter, which LiveOperations to fetch.
     */
    where?: LiveOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of LiveOperations to fetch.
     */
    orderBy?: LiveOperationOrderByWithRelationInput | LiveOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing LiveOperations.
     */
    cursor?: LiveOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` LiveOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` LiveOperations.
     */
    skip?: number
    distinct?: LiveOperationScalarFieldEnum | LiveOperationScalarFieldEnum[]
  }

  /**
   * LiveOperation create
   */
  export type LiveOperationCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveOperation
     */
    select?: LiveOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveOperation
     */
    omit?: LiveOperationOmit<ExtArgs> | null
    /**
     * The data needed to create a LiveOperation.
     */
    data: XOR<LiveOperationCreateInput, LiveOperationUncheckedCreateInput>
  }

  /**
   * LiveOperation createMany
   */
  export type LiveOperationCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many LiveOperations.
     */
    data: LiveOperationCreateManyInput | LiveOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * LiveOperation createManyAndReturn
   */
  export type LiveOperationCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveOperation
     */
    select?: LiveOperationSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the LiveOperation
     */
    omit?: LiveOperationOmit<ExtArgs> | null
    /**
     * The data used to create many LiveOperations.
     */
    data: LiveOperationCreateManyInput | LiveOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * LiveOperation update
   */
  export type LiveOperationUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveOperation
     */
    select?: LiveOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveOperation
     */
    omit?: LiveOperationOmit<ExtArgs> | null
    /**
     * The data needed to update a LiveOperation.
     */
    data: XOR<LiveOperationUpdateInput, LiveOperationUncheckedUpdateInput>
    /**
     * Choose, which LiveOperation to update.
     */
    where: LiveOperationWhereUniqueInput
  }

  /**
   * LiveOperation updateMany
   */
  export type LiveOperationUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update LiveOperations.
     */
    data: XOR<LiveOperationUpdateManyMutationInput, LiveOperationUncheckedUpdateManyInput>
    /**
     * Filter which LiveOperations to update
     */
    where?: LiveOperationWhereInput
    /**
     * Limit how many LiveOperations to update.
     */
    limit?: number
  }

  /**
   * LiveOperation updateManyAndReturn
   */
  export type LiveOperationUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveOperation
     */
    select?: LiveOperationSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the LiveOperation
     */
    omit?: LiveOperationOmit<ExtArgs> | null
    /**
     * The data used to update LiveOperations.
     */
    data: XOR<LiveOperationUpdateManyMutationInput, LiveOperationUncheckedUpdateManyInput>
    /**
     * Filter which LiveOperations to update
     */
    where?: LiveOperationWhereInput
    /**
     * Limit how many LiveOperations to update.
     */
    limit?: number
  }

  /**
   * LiveOperation upsert
   */
  export type LiveOperationUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveOperation
     */
    select?: LiveOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveOperation
     */
    omit?: LiveOperationOmit<ExtArgs> | null
    /**
     * The filter to search for the LiveOperation to update in case it exists.
     */
    where: LiveOperationWhereUniqueInput
    /**
     * In case the LiveOperation found by the `where` argument doesn't exist, create a new LiveOperation with this data.
     */
    create: XOR<LiveOperationCreateInput, LiveOperationUncheckedCreateInput>
    /**
     * In case the LiveOperation was found with the provided `where` argument, update it with this data.
     */
    update: XOR<LiveOperationUpdateInput, LiveOperationUncheckedUpdateInput>
  }

  /**
   * LiveOperation delete
   */
  export type LiveOperationDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveOperation
     */
    select?: LiveOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveOperation
     */
    omit?: LiveOperationOmit<ExtArgs> | null
    /**
     * Filter which LiveOperation to delete.
     */
    where: LiveOperationWhereUniqueInput
  }

  /**
   * LiveOperation deleteMany
   */
  export type LiveOperationDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which LiveOperations to delete
     */
    where?: LiveOperationWhereInput
    /**
     * Limit how many LiveOperations to delete.
     */
    limit?: number
  }

  /**
   * LiveOperation without action
   */
  export type LiveOperationDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the LiveOperation
     */
    select?: LiveOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the LiveOperation
     */
    omit?: LiveOperationOmit<ExtArgs> | null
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


  export const LiveStreamScalarFieldEnum: {
    id: 'id',
    hostId: 'hostId',
    title: 'title',
    status: 'status',
    livekitRoomName: 'livekitRoomName',
    replayUrl: 'replayUrl',
    viewerCount: 'viewerCount',
    startedAt: 'startedAt',
    endedAt: 'endedAt'
  };

  export type LiveStreamScalarFieldEnum = (typeof LiveStreamScalarFieldEnum)[keyof typeof LiveStreamScalarFieldEnum]


  export const LiveChatMessageScalarFieldEnum: {
    id: 'id',
    streamId: 'streamId',
    senderId: 'senderId',
    body: 'body',
    idempotencyKey: 'idempotencyKey',
    createdAt: 'createdAt'
  };

  export type LiveChatMessageScalarFieldEnum = (typeof LiveChatMessageScalarFieldEnum)[keyof typeof LiveChatMessageScalarFieldEnum]


  export const LiveOperationScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    idempotencyKey: 'idempotencyKey',
    streamId: 'streamId',
    action: 'action',
    createdAt: 'createdAt'
  };

  export type LiveOperationScalarFieldEnum = (typeof LiveOperationScalarFieldEnum)[keyof typeof LiveOperationScalarFieldEnum]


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


  export type LiveStreamWhereInput = {
    AND?: LiveStreamWhereInput | LiveStreamWhereInput[]
    OR?: LiveStreamWhereInput[]
    NOT?: LiveStreamWhereInput | LiveStreamWhereInput[]
    id?: UuidFilter<"LiveStream"> | string
    hostId?: UuidFilter<"LiveStream"> | string
    title?: StringFilter<"LiveStream"> | string
    status?: StringFilter<"LiveStream"> | string
    livekitRoomName?: StringFilter<"LiveStream"> | string
    replayUrl?: StringNullableFilter<"LiveStream"> | string | null
    viewerCount?: IntFilter<"LiveStream"> | number
    startedAt?: DateTimeFilter<"LiveStream"> | Date | string
    endedAt?: DateTimeNullableFilter<"LiveStream"> | Date | string | null
    chat?: LiveChatMessageListRelationFilter
  }

  export type LiveStreamOrderByWithRelationInput = {
    id?: SortOrder
    hostId?: SortOrder
    title?: SortOrder
    status?: SortOrder
    livekitRoomName?: SortOrder
    replayUrl?: SortOrderInput | SortOrder
    viewerCount?: SortOrder
    startedAt?: SortOrder
    endedAt?: SortOrderInput | SortOrder
    chat?: LiveChatMessageOrderByRelationAggregateInput
  }

  export type LiveStreamWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: LiveStreamWhereInput | LiveStreamWhereInput[]
    OR?: LiveStreamWhereInput[]
    NOT?: LiveStreamWhereInput | LiveStreamWhereInput[]
    hostId?: UuidFilter<"LiveStream"> | string
    title?: StringFilter<"LiveStream"> | string
    status?: StringFilter<"LiveStream"> | string
    livekitRoomName?: StringFilter<"LiveStream"> | string
    replayUrl?: StringNullableFilter<"LiveStream"> | string | null
    viewerCount?: IntFilter<"LiveStream"> | number
    startedAt?: DateTimeFilter<"LiveStream"> | Date | string
    endedAt?: DateTimeNullableFilter<"LiveStream"> | Date | string | null
    chat?: LiveChatMessageListRelationFilter
  }, "id">

  export type LiveStreamOrderByWithAggregationInput = {
    id?: SortOrder
    hostId?: SortOrder
    title?: SortOrder
    status?: SortOrder
    livekitRoomName?: SortOrder
    replayUrl?: SortOrderInput | SortOrder
    viewerCount?: SortOrder
    startedAt?: SortOrder
    endedAt?: SortOrderInput | SortOrder
    _count?: LiveStreamCountOrderByAggregateInput
    _avg?: LiveStreamAvgOrderByAggregateInput
    _max?: LiveStreamMaxOrderByAggregateInput
    _min?: LiveStreamMinOrderByAggregateInput
    _sum?: LiveStreamSumOrderByAggregateInput
  }

  export type LiveStreamScalarWhereWithAggregatesInput = {
    AND?: LiveStreamScalarWhereWithAggregatesInput | LiveStreamScalarWhereWithAggregatesInput[]
    OR?: LiveStreamScalarWhereWithAggregatesInput[]
    NOT?: LiveStreamScalarWhereWithAggregatesInput | LiveStreamScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"LiveStream"> | string
    hostId?: UuidWithAggregatesFilter<"LiveStream"> | string
    title?: StringWithAggregatesFilter<"LiveStream"> | string
    status?: StringWithAggregatesFilter<"LiveStream"> | string
    livekitRoomName?: StringWithAggregatesFilter<"LiveStream"> | string
    replayUrl?: StringNullableWithAggregatesFilter<"LiveStream"> | string | null
    viewerCount?: IntWithAggregatesFilter<"LiveStream"> | number
    startedAt?: DateTimeWithAggregatesFilter<"LiveStream"> | Date | string
    endedAt?: DateTimeNullableWithAggregatesFilter<"LiveStream"> | Date | string | null
  }

  export type LiveChatMessageWhereInput = {
    AND?: LiveChatMessageWhereInput | LiveChatMessageWhereInput[]
    OR?: LiveChatMessageWhereInput[]
    NOT?: LiveChatMessageWhereInput | LiveChatMessageWhereInput[]
    id?: UuidFilter<"LiveChatMessage"> | string
    streamId?: UuidFilter<"LiveChatMessage"> | string
    senderId?: UuidFilter<"LiveChatMessage"> | string
    body?: StringFilter<"LiveChatMessage"> | string
    idempotencyKey?: UuidFilter<"LiveChatMessage"> | string
    createdAt?: DateTimeFilter<"LiveChatMessage"> | Date | string
    stream?: XOR<LiveStreamScalarRelationFilter, LiveStreamWhereInput>
  }

  export type LiveChatMessageOrderByWithRelationInput = {
    id?: SortOrder
    streamId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    idempotencyKey?: SortOrder
    createdAt?: SortOrder
    stream?: LiveStreamOrderByWithRelationInput
  }

  export type LiveChatMessageWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    senderId_idempotencyKey?: LiveChatMessageSenderIdIdempotencyKeyCompoundUniqueInput
    AND?: LiveChatMessageWhereInput | LiveChatMessageWhereInput[]
    OR?: LiveChatMessageWhereInput[]
    NOT?: LiveChatMessageWhereInput | LiveChatMessageWhereInput[]
    streamId?: UuidFilter<"LiveChatMessage"> | string
    senderId?: UuidFilter<"LiveChatMessage"> | string
    body?: StringFilter<"LiveChatMessage"> | string
    idempotencyKey?: UuidFilter<"LiveChatMessage"> | string
    createdAt?: DateTimeFilter<"LiveChatMessage"> | Date | string
    stream?: XOR<LiveStreamScalarRelationFilter, LiveStreamWhereInput>
  }, "id" | "senderId_idempotencyKey">

  export type LiveChatMessageOrderByWithAggregationInput = {
    id?: SortOrder
    streamId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    idempotencyKey?: SortOrder
    createdAt?: SortOrder
    _count?: LiveChatMessageCountOrderByAggregateInput
    _max?: LiveChatMessageMaxOrderByAggregateInput
    _min?: LiveChatMessageMinOrderByAggregateInput
  }

  export type LiveChatMessageScalarWhereWithAggregatesInput = {
    AND?: LiveChatMessageScalarWhereWithAggregatesInput | LiveChatMessageScalarWhereWithAggregatesInput[]
    OR?: LiveChatMessageScalarWhereWithAggregatesInput[]
    NOT?: LiveChatMessageScalarWhereWithAggregatesInput | LiveChatMessageScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"LiveChatMessage"> | string
    streamId?: UuidWithAggregatesFilter<"LiveChatMessage"> | string
    senderId?: UuidWithAggregatesFilter<"LiveChatMessage"> | string
    body?: StringWithAggregatesFilter<"LiveChatMessage"> | string
    idempotencyKey?: UuidWithAggregatesFilter<"LiveChatMessage"> | string
    createdAt?: DateTimeWithAggregatesFilter<"LiveChatMessage"> | Date | string
  }

  export type LiveOperationWhereInput = {
    AND?: LiveOperationWhereInput | LiveOperationWhereInput[]
    OR?: LiveOperationWhereInput[]
    NOT?: LiveOperationWhereInput | LiveOperationWhereInput[]
    id?: UuidFilter<"LiveOperation"> | string
    userId?: UuidFilter<"LiveOperation"> | string
    idempotencyKey?: UuidFilter<"LiveOperation"> | string
    streamId?: UuidFilter<"LiveOperation"> | string
    action?: StringFilter<"LiveOperation"> | string
    createdAt?: DateTimeFilter<"LiveOperation"> | Date | string
  }

  export type LiveOperationOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    streamId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type LiveOperationWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    userId_idempotencyKey?: LiveOperationUserIdIdempotencyKeyCompoundUniqueInput
    AND?: LiveOperationWhereInput | LiveOperationWhereInput[]
    OR?: LiveOperationWhereInput[]
    NOT?: LiveOperationWhereInput | LiveOperationWhereInput[]
    userId?: UuidFilter<"LiveOperation"> | string
    idempotencyKey?: UuidFilter<"LiveOperation"> | string
    streamId?: UuidFilter<"LiveOperation"> | string
    action?: StringFilter<"LiveOperation"> | string
    createdAt?: DateTimeFilter<"LiveOperation"> | Date | string
  }, "id" | "userId_idempotencyKey">

  export type LiveOperationOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    streamId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
    _count?: LiveOperationCountOrderByAggregateInput
    _max?: LiveOperationMaxOrderByAggregateInput
    _min?: LiveOperationMinOrderByAggregateInput
  }

  export type LiveOperationScalarWhereWithAggregatesInput = {
    AND?: LiveOperationScalarWhereWithAggregatesInput | LiveOperationScalarWhereWithAggregatesInput[]
    OR?: LiveOperationScalarWhereWithAggregatesInput[]
    NOT?: LiveOperationScalarWhereWithAggregatesInput | LiveOperationScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"LiveOperation"> | string
    userId?: UuidWithAggregatesFilter<"LiveOperation"> | string
    idempotencyKey?: UuidWithAggregatesFilter<"LiveOperation"> | string
    streamId?: UuidWithAggregatesFilter<"LiveOperation"> | string
    action?: StringWithAggregatesFilter<"LiveOperation"> | string
    createdAt?: DateTimeWithAggregatesFilter<"LiveOperation"> | Date | string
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

  export type LiveStreamCreateInput = {
    id?: string
    hostId: string
    title: string
    status?: string
    livekitRoomName: string
    replayUrl?: string | null
    viewerCount?: number
    startedAt?: Date | string
    endedAt?: Date | string | null
    chat?: LiveChatMessageCreateNestedManyWithoutStreamInput
  }

  export type LiveStreamUncheckedCreateInput = {
    id?: string
    hostId: string
    title: string
    status?: string
    livekitRoomName: string
    replayUrl?: string | null
    viewerCount?: number
    startedAt?: Date | string
    endedAt?: Date | string | null
    chat?: LiveChatMessageUncheckedCreateNestedManyWithoutStreamInput
  }

  export type LiveStreamUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    livekitRoomName?: StringFieldUpdateOperationsInput | string
    replayUrl?: NullableStringFieldUpdateOperationsInput | string | null
    viewerCount?: IntFieldUpdateOperationsInput | number
    startedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    endedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    chat?: LiveChatMessageUpdateManyWithoutStreamNestedInput
  }

  export type LiveStreamUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    livekitRoomName?: StringFieldUpdateOperationsInput | string
    replayUrl?: NullableStringFieldUpdateOperationsInput | string | null
    viewerCount?: IntFieldUpdateOperationsInput | number
    startedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    endedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    chat?: LiveChatMessageUncheckedUpdateManyWithoutStreamNestedInput
  }

  export type LiveStreamCreateManyInput = {
    id?: string
    hostId: string
    title: string
    status?: string
    livekitRoomName: string
    replayUrl?: string | null
    viewerCount?: number
    startedAt?: Date | string
    endedAt?: Date | string | null
  }

  export type LiveStreamUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    livekitRoomName?: StringFieldUpdateOperationsInput | string
    replayUrl?: NullableStringFieldUpdateOperationsInput | string | null
    viewerCount?: IntFieldUpdateOperationsInput | number
    startedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    endedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type LiveStreamUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    livekitRoomName?: StringFieldUpdateOperationsInput | string
    replayUrl?: NullableStringFieldUpdateOperationsInput | string | null
    viewerCount?: IntFieldUpdateOperationsInput | number
    startedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    endedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type LiveChatMessageCreateInput = {
    id?: string
    senderId: string
    body: string
    idempotencyKey: string
    createdAt?: Date | string
    stream: LiveStreamCreateNestedOneWithoutChatInput
  }

  export type LiveChatMessageUncheckedCreateInput = {
    id?: string
    streamId: string
    senderId: string
    body: string
    idempotencyKey: string
    createdAt?: Date | string
  }

  export type LiveChatMessageUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    stream?: LiveStreamUpdateOneRequiredWithoutChatNestedInput
  }

  export type LiveChatMessageUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    streamId?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LiveChatMessageCreateManyInput = {
    id?: string
    streamId: string
    senderId: string
    body: string
    idempotencyKey: string
    createdAt?: Date | string
  }

  export type LiveChatMessageUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LiveChatMessageUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    streamId?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LiveOperationCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    streamId: string
    action: string
    createdAt?: Date | string
  }

  export type LiveOperationUncheckedCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    streamId: string
    action: string
    createdAt?: Date | string
  }

  export type LiveOperationUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    streamId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LiveOperationUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    streamId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LiveOperationCreateManyInput = {
    id?: string
    userId: string
    idempotencyKey: string
    streamId: string
    action: string
    createdAt?: Date | string
  }

  export type LiveOperationUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    streamId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LiveOperationUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    streamId?: StringFieldUpdateOperationsInput | string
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

  export type LiveChatMessageListRelationFilter = {
    every?: LiveChatMessageWhereInput
    some?: LiveChatMessageWhereInput
    none?: LiveChatMessageWhereInput
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type LiveChatMessageOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type LiveStreamCountOrderByAggregateInput = {
    id?: SortOrder
    hostId?: SortOrder
    title?: SortOrder
    status?: SortOrder
    livekitRoomName?: SortOrder
    replayUrl?: SortOrder
    viewerCount?: SortOrder
    startedAt?: SortOrder
    endedAt?: SortOrder
  }

  export type LiveStreamAvgOrderByAggregateInput = {
    viewerCount?: SortOrder
  }

  export type LiveStreamMaxOrderByAggregateInput = {
    id?: SortOrder
    hostId?: SortOrder
    title?: SortOrder
    status?: SortOrder
    livekitRoomName?: SortOrder
    replayUrl?: SortOrder
    viewerCount?: SortOrder
    startedAt?: SortOrder
    endedAt?: SortOrder
  }

  export type LiveStreamMinOrderByAggregateInput = {
    id?: SortOrder
    hostId?: SortOrder
    title?: SortOrder
    status?: SortOrder
    livekitRoomName?: SortOrder
    replayUrl?: SortOrder
    viewerCount?: SortOrder
    startedAt?: SortOrder
    endedAt?: SortOrder
  }

  export type LiveStreamSumOrderByAggregateInput = {
    viewerCount?: SortOrder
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

  export type LiveStreamScalarRelationFilter = {
    is?: LiveStreamWhereInput
    isNot?: LiveStreamWhereInput
  }

  export type LiveChatMessageSenderIdIdempotencyKeyCompoundUniqueInput = {
    senderId: string
    idempotencyKey: string
  }

  export type LiveChatMessageCountOrderByAggregateInput = {
    id?: SortOrder
    streamId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    idempotencyKey?: SortOrder
    createdAt?: SortOrder
  }

  export type LiveChatMessageMaxOrderByAggregateInput = {
    id?: SortOrder
    streamId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    idempotencyKey?: SortOrder
    createdAt?: SortOrder
  }

  export type LiveChatMessageMinOrderByAggregateInput = {
    id?: SortOrder
    streamId?: SortOrder
    senderId?: SortOrder
    body?: SortOrder
    idempotencyKey?: SortOrder
    createdAt?: SortOrder
  }

  export type LiveOperationUserIdIdempotencyKeyCompoundUniqueInput = {
    userId: string
    idempotencyKey: string
  }

  export type LiveOperationCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    streamId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type LiveOperationMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    streamId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type LiveOperationMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    streamId?: SortOrder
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

  export type LiveChatMessageCreateNestedManyWithoutStreamInput = {
    create?: XOR<LiveChatMessageCreateWithoutStreamInput, LiveChatMessageUncheckedCreateWithoutStreamInput> | LiveChatMessageCreateWithoutStreamInput[] | LiveChatMessageUncheckedCreateWithoutStreamInput[]
    connectOrCreate?: LiveChatMessageCreateOrConnectWithoutStreamInput | LiveChatMessageCreateOrConnectWithoutStreamInput[]
    createMany?: LiveChatMessageCreateManyStreamInputEnvelope
    connect?: LiveChatMessageWhereUniqueInput | LiveChatMessageWhereUniqueInput[]
  }

  export type LiveChatMessageUncheckedCreateNestedManyWithoutStreamInput = {
    create?: XOR<LiveChatMessageCreateWithoutStreamInput, LiveChatMessageUncheckedCreateWithoutStreamInput> | LiveChatMessageCreateWithoutStreamInput[] | LiveChatMessageUncheckedCreateWithoutStreamInput[]
    connectOrCreate?: LiveChatMessageCreateOrConnectWithoutStreamInput | LiveChatMessageCreateOrConnectWithoutStreamInput[]
    createMany?: LiveChatMessageCreateManyStreamInputEnvelope
    connect?: LiveChatMessageWhereUniqueInput | LiveChatMessageWhereUniqueInput[]
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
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

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type LiveChatMessageUpdateManyWithoutStreamNestedInput = {
    create?: XOR<LiveChatMessageCreateWithoutStreamInput, LiveChatMessageUncheckedCreateWithoutStreamInput> | LiveChatMessageCreateWithoutStreamInput[] | LiveChatMessageUncheckedCreateWithoutStreamInput[]
    connectOrCreate?: LiveChatMessageCreateOrConnectWithoutStreamInput | LiveChatMessageCreateOrConnectWithoutStreamInput[]
    upsert?: LiveChatMessageUpsertWithWhereUniqueWithoutStreamInput | LiveChatMessageUpsertWithWhereUniqueWithoutStreamInput[]
    createMany?: LiveChatMessageCreateManyStreamInputEnvelope
    set?: LiveChatMessageWhereUniqueInput | LiveChatMessageWhereUniqueInput[]
    disconnect?: LiveChatMessageWhereUniqueInput | LiveChatMessageWhereUniqueInput[]
    delete?: LiveChatMessageWhereUniqueInput | LiveChatMessageWhereUniqueInput[]
    connect?: LiveChatMessageWhereUniqueInput | LiveChatMessageWhereUniqueInput[]
    update?: LiveChatMessageUpdateWithWhereUniqueWithoutStreamInput | LiveChatMessageUpdateWithWhereUniqueWithoutStreamInput[]
    updateMany?: LiveChatMessageUpdateManyWithWhereWithoutStreamInput | LiveChatMessageUpdateManyWithWhereWithoutStreamInput[]
    deleteMany?: LiveChatMessageScalarWhereInput | LiveChatMessageScalarWhereInput[]
  }

  export type LiveChatMessageUncheckedUpdateManyWithoutStreamNestedInput = {
    create?: XOR<LiveChatMessageCreateWithoutStreamInput, LiveChatMessageUncheckedCreateWithoutStreamInput> | LiveChatMessageCreateWithoutStreamInput[] | LiveChatMessageUncheckedCreateWithoutStreamInput[]
    connectOrCreate?: LiveChatMessageCreateOrConnectWithoutStreamInput | LiveChatMessageCreateOrConnectWithoutStreamInput[]
    upsert?: LiveChatMessageUpsertWithWhereUniqueWithoutStreamInput | LiveChatMessageUpsertWithWhereUniqueWithoutStreamInput[]
    createMany?: LiveChatMessageCreateManyStreamInputEnvelope
    set?: LiveChatMessageWhereUniqueInput | LiveChatMessageWhereUniqueInput[]
    disconnect?: LiveChatMessageWhereUniqueInput | LiveChatMessageWhereUniqueInput[]
    delete?: LiveChatMessageWhereUniqueInput | LiveChatMessageWhereUniqueInput[]
    connect?: LiveChatMessageWhereUniqueInput | LiveChatMessageWhereUniqueInput[]
    update?: LiveChatMessageUpdateWithWhereUniqueWithoutStreamInput | LiveChatMessageUpdateWithWhereUniqueWithoutStreamInput[]
    updateMany?: LiveChatMessageUpdateManyWithWhereWithoutStreamInput | LiveChatMessageUpdateManyWithWhereWithoutStreamInput[]
    deleteMany?: LiveChatMessageScalarWhereInput | LiveChatMessageScalarWhereInput[]
  }

  export type LiveStreamCreateNestedOneWithoutChatInput = {
    create?: XOR<LiveStreamCreateWithoutChatInput, LiveStreamUncheckedCreateWithoutChatInput>
    connectOrCreate?: LiveStreamCreateOrConnectWithoutChatInput
    connect?: LiveStreamWhereUniqueInput
  }

  export type LiveStreamUpdateOneRequiredWithoutChatNestedInput = {
    create?: XOR<LiveStreamCreateWithoutChatInput, LiveStreamUncheckedCreateWithoutChatInput>
    connectOrCreate?: LiveStreamCreateOrConnectWithoutChatInput
    upsert?: LiveStreamUpsertWithoutChatInput
    connect?: LiveStreamWhereUniqueInput
    update?: XOR<XOR<LiveStreamUpdateToOneWithWhereWithoutChatInput, LiveStreamUpdateWithoutChatInput>, LiveStreamUncheckedUpdateWithoutChatInput>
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

  export type LiveChatMessageCreateWithoutStreamInput = {
    id?: string
    senderId: string
    body: string
    idempotencyKey: string
    createdAt?: Date | string
  }

  export type LiveChatMessageUncheckedCreateWithoutStreamInput = {
    id?: string
    senderId: string
    body: string
    idempotencyKey: string
    createdAt?: Date | string
  }

  export type LiveChatMessageCreateOrConnectWithoutStreamInput = {
    where: LiveChatMessageWhereUniqueInput
    create: XOR<LiveChatMessageCreateWithoutStreamInput, LiveChatMessageUncheckedCreateWithoutStreamInput>
  }

  export type LiveChatMessageCreateManyStreamInputEnvelope = {
    data: LiveChatMessageCreateManyStreamInput | LiveChatMessageCreateManyStreamInput[]
    skipDuplicates?: boolean
  }

  export type LiveChatMessageUpsertWithWhereUniqueWithoutStreamInput = {
    where: LiveChatMessageWhereUniqueInput
    update: XOR<LiveChatMessageUpdateWithoutStreamInput, LiveChatMessageUncheckedUpdateWithoutStreamInput>
    create: XOR<LiveChatMessageCreateWithoutStreamInput, LiveChatMessageUncheckedCreateWithoutStreamInput>
  }

  export type LiveChatMessageUpdateWithWhereUniqueWithoutStreamInput = {
    where: LiveChatMessageWhereUniqueInput
    data: XOR<LiveChatMessageUpdateWithoutStreamInput, LiveChatMessageUncheckedUpdateWithoutStreamInput>
  }

  export type LiveChatMessageUpdateManyWithWhereWithoutStreamInput = {
    where: LiveChatMessageScalarWhereInput
    data: XOR<LiveChatMessageUpdateManyMutationInput, LiveChatMessageUncheckedUpdateManyWithoutStreamInput>
  }

  export type LiveChatMessageScalarWhereInput = {
    AND?: LiveChatMessageScalarWhereInput | LiveChatMessageScalarWhereInput[]
    OR?: LiveChatMessageScalarWhereInput[]
    NOT?: LiveChatMessageScalarWhereInput | LiveChatMessageScalarWhereInput[]
    id?: UuidFilter<"LiveChatMessage"> | string
    streamId?: UuidFilter<"LiveChatMessage"> | string
    senderId?: UuidFilter<"LiveChatMessage"> | string
    body?: StringFilter<"LiveChatMessage"> | string
    idempotencyKey?: UuidFilter<"LiveChatMessage"> | string
    createdAt?: DateTimeFilter<"LiveChatMessage"> | Date | string
  }

  export type LiveStreamCreateWithoutChatInput = {
    id?: string
    hostId: string
    title: string
    status?: string
    livekitRoomName: string
    replayUrl?: string | null
    viewerCount?: number
    startedAt?: Date | string
    endedAt?: Date | string | null
  }

  export type LiveStreamUncheckedCreateWithoutChatInput = {
    id?: string
    hostId: string
    title: string
    status?: string
    livekitRoomName: string
    replayUrl?: string | null
    viewerCount?: number
    startedAt?: Date | string
    endedAt?: Date | string | null
  }

  export type LiveStreamCreateOrConnectWithoutChatInput = {
    where: LiveStreamWhereUniqueInput
    create: XOR<LiveStreamCreateWithoutChatInput, LiveStreamUncheckedCreateWithoutChatInput>
  }

  export type LiveStreamUpsertWithoutChatInput = {
    update: XOR<LiveStreamUpdateWithoutChatInput, LiveStreamUncheckedUpdateWithoutChatInput>
    create: XOR<LiveStreamCreateWithoutChatInput, LiveStreamUncheckedCreateWithoutChatInput>
    where?: LiveStreamWhereInput
  }

  export type LiveStreamUpdateToOneWithWhereWithoutChatInput = {
    where?: LiveStreamWhereInput
    data: XOR<LiveStreamUpdateWithoutChatInput, LiveStreamUncheckedUpdateWithoutChatInput>
  }

  export type LiveStreamUpdateWithoutChatInput = {
    id?: StringFieldUpdateOperationsInput | string
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    livekitRoomName?: StringFieldUpdateOperationsInput | string
    replayUrl?: NullableStringFieldUpdateOperationsInput | string | null
    viewerCount?: IntFieldUpdateOperationsInput | number
    startedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    endedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type LiveStreamUncheckedUpdateWithoutChatInput = {
    id?: StringFieldUpdateOperationsInput | string
    hostId?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    livekitRoomName?: StringFieldUpdateOperationsInput | string
    replayUrl?: NullableStringFieldUpdateOperationsInput | string | null
    viewerCount?: IntFieldUpdateOperationsInput | number
    startedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    endedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type LiveChatMessageCreateManyStreamInput = {
    id?: string
    senderId: string
    body: string
    idempotencyKey: string
    createdAt?: Date | string
  }

  export type LiveChatMessageUpdateWithoutStreamInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LiveChatMessageUncheckedUpdateWithoutStreamInput = {
    id?: StringFieldUpdateOperationsInput | string
    senderId?: StringFieldUpdateOperationsInput | string
    body?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type LiveChatMessageUncheckedUpdateManyWithoutStreamInput = {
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