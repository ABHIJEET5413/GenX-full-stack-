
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
 * Model SearchDocument
 * 
 */
export type SearchDocument = $Result.DefaultSelection<Prisma.$SearchDocumentPayload>
/**
 * Model SearchEventOperation
 * 
 */
export type SearchEventOperation = $Result.DefaultSelection<Prisma.$SearchEventOperationPayload>

/**
 * ##  Prisma Client ʲˢ
 *
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient()
 * // Fetch zero or more SearchDocuments
 * const searchDocuments = await prisma.searchDocument.findMany()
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
   * // Fetch zero or more SearchDocuments
   * const searchDocuments = await prisma.searchDocument.findMany()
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
   * `prisma.searchDocument`: Exposes CRUD operations for the **SearchDocument** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more SearchDocuments
    * const searchDocuments = await prisma.searchDocument.findMany()
    * ```
    */
  get searchDocument(): Prisma.SearchDocumentDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.searchEventOperation`: Exposes CRUD operations for the **SearchEventOperation** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more SearchEventOperations
    * const searchEventOperations = await prisma.searchEventOperation.findMany()
    * ```
    */
  get searchEventOperation(): Prisma.SearchEventOperationDelegate<ExtArgs, ClientOptions>;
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
    SearchDocument: 'SearchDocument',
    SearchEventOperation: 'SearchEventOperation'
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
      modelProps: "searchDocument" | "searchEventOperation"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      SearchDocument: {
        payload: Prisma.$SearchDocumentPayload<ExtArgs>
        fields: Prisma.SearchDocumentFieldRefs
        operations: {
          findUnique: {
            args: Prisma.SearchDocumentFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchDocumentPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.SearchDocumentFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchDocumentPayload>
          }
          findFirst: {
            args: Prisma.SearchDocumentFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchDocumentPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.SearchDocumentFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchDocumentPayload>
          }
          findMany: {
            args: Prisma.SearchDocumentFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchDocumentPayload>[]
          }
          create: {
            args: Prisma.SearchDocumentCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchDocumentPayload>
          }
          createMany: {
            args: Prisma.SearchDocumentCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.SearchDocumentCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchDocumentPayload>[]
          }
          delete: {
            args: Prisma.SearchDocumentDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchDocumentPayload>
          }
          update: {
            args: Prisma.SearchDocumentUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchDocumentPayload>
          }
          deleteMany: {
            args: Prisma.SearchDocumentDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.SearchDocumentUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.SearchDocumentUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchDocumentPayload>[]
          }
          upsert: {
            args: Prisma.SearchDocumentUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchDocumentPayload>
          }
          aggregate: {
            args: Prisma.SearchDocumentAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateSearchDocument>
          }
          groupBy: {
            args: Prisma.SearchDocumentGroupByArgs<ExtArgs>
            result: $Utils.Optional<SearchDocumentGroupByOutputType>[]
          }
          count: {
            args: Prisma.SearchDocumentCountArgs<ExtArgs>
            result: $Utils.Optional<SearchDocumentCountAggregateOutputType> | number
          }
        }
      }
      SearchEventOperation: {
        payload: Prisma.$SearchEventOperationPayload<ExtArgs>
        fields: Prisma.SearchEventOperationFieldRefs
        operations: {
          findUnique: {
            args: Prisma.SearchEventOperationFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchEventOperationPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.SearchEventOperationFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchEventOperationPayload>
          }
          findFirst: {
            args: Prisma.SearchEventOperationFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchEventOperationPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.SearchEventOperationFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchEventOperationPayload>
          }
          findMany: {
            args: Prisma.SearchEventOperationFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchEventOperationPayload>[]
          }
          create: {
            args: Prisma.SearchEventOperationCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchEventOperationPayload>
          }
          createMany: {
            args: Prisma.SearchEventOperationCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.SearchEventOperationCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchEventOperationPayload>[]
          }
          delete: {
            args: Prisma.SearchEventOperationDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchEventOperationPayload>
          }
          update: {
            args: Prisma.SearchEventOperationUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchEventOperationPayload>
          }
          deleteMany: {
            args: Prisma.SearchEventOperationDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.SearchEventOperationUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.SearchEventOperationUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchEventOperationPayload>[]
          }
          upsert: {
            args: Prisma.SearchEventOperationUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SearchEventOperationPayload>
          }
          aggregate: {
            args: Prisma.SearchEventOperationAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateSearchEventOperation>
          }
          groupBy: {
            args: Prisma.SearchEventOperationGroupByArgs<ExtArgs>
            result: $Utils.Optional<SearchEventOperationGroupByOutputType>[]
          }
          count: {
            args: Prisma.SearchEventOperationCountArgs<ExtArgs>
            result: $Utils.Optional<SearchEventOperationCountAggregateOutputType> | number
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
    searchDocument?: SearchDocumentOmit
    searchEventOperation?: SearchEventOperationOmit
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
   * Model SearchDocument
   */

  export type AggregateSearchDocument = {
    _count: SearchDocumentCountAggregateOutputType | null
    _avg: SearchDocumentAvgAggregateOutputType | null
    _sum: SearchDocumentSumAggregateOutputType | null
    _min: SearchDocumentMinAggregateOutputType | null
    _max: SearchDocumentMaxAggregateOutputType | null
  }

  export type SearchDocumentAvgAggregateOutputType = {
    score: number | null
  }

  export type SearchDocumentSumAggregateOutputType = {
    score: number | null
  }

  export type SearchDocumentMinAggregateOutputType = {
    id: string | null
    entityId: string | null
    type: string | null
    title: string | null
    subtitle: string | null
    score: number | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type SearchDocumentMaxAggregateOutputType = {
    id: string | null
    entityId: string | null
    type: string | null
    title: string | null
    subtitle: string | null
    score: number | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type SearchDocumentCountAggregateOutputType = {
    id: number
    entityId: number
    type: number
    title: number
    subtitle: number
    tags: number
    score: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type SearchDocumentAvgAggregateInputType = {
    score?: true
  }

  export type SearchDocumentSumAggregateInputType = {
    score?: true
  }

  export type SearchDocumentMinAggregateInputType = {
    id?: true
    entityId?: true
    type?: true
    title?: true
    subtitle?: true
    score?: true
    createdAt?: true
    updatedAt?: true
  }

  export type SearchDocumentMaxAggregateInputType = {
    id?: true
    entityId?: true
    type?: true
    title?: true
    subtitle?: true
    score?: true
    createdAt?: true
    updatedAt?: true
  }

  export type SearchDocumentCountAggregateInputType = {
    id?: true
    entityId?: true
    type?: true
    title?: true
    subtitle?: true
    tags?: true
    score?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type SearchDocumentAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which SearchDocument to aggregate.
     */
    where?: SearchDocumentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SearchDocuments to fetch.
     */
    orderBy?: SearchDocumentOrderByWithRelationInput | SearchDocumentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: SearchDocumentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SearchDocuments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SearchDocuments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned SearchDocuments
    **/
    _count?: true | SearchDocumentCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: SearchDocumentAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: SearchDocumentSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: SearchDocumentMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: SearchDocumentMaxAggregateInputType
  }

  export type GetSearchDocumentAggregateType<T extends SearchDocumentAggregateArgs> = {
        [P in keyof T & keyof AggregateSearchDocument]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateSearchDocument[P]>
      : GetScalarType<T[P], AggregateSearchDocument[P]>
  }




  export type SearchDocumentGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: SearchDocumentWhereInput
    orderBy?: SearchDocumentOrderByWithAggregationInput | SearchDocumentOrderByWithAggregationInput[]
    by: SearchDocumentScalarFieldEnum[] | SearchDocumentScalarFieldEnum
    having?: SearchDocumentScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: SearchDocumentCountAggregateInputType | true
    _avg?: SearchDocumentAvgAggregateInputType
    _sum?: SearchDocumentSumAggregateInputType
    _min?: SearchDocumentMinAggregateInputType
    _max?: SearchDocumentMaxAggregateInputType
  }

  export type SearchDocumentGroupByOutputType = {
    id: string
    entityId: string
    type: string
    title: string
    subtitle: string | null
    tags: string[]
    score: number
    createdAt: Date
    updatedAt: Date
    _count: SearchDocumentCountAggregateOutputType | null
    _avg: SearchDocumentAvgAggregateOutputType | null
    _sum: SearchDocumentSumAggregateOutputType | null
    _min: SearchDocumentMinAggregateOutputType | null
    _max: SearchDocumentMaxAggregateOutputType | null
  }

  type GetSearchDocumentGroupByPayload<T extends SearchDocumentGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<SearchDocumentGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof SearchDocumentGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], SearchDocumentGroupByOutputType[P]>
            : GetScalarType<T[P], SearchDocumentGroupByOutputType[P]>
        }
      >
    >


  export type SearchDocumentSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    entityId?: boolean
    type?: boolean
    title?: boolean
    subtitle?: boolean
    tags?: boolean
    score?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["searchDocument"]>

  export type SearchDocumentSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    entityId?: boolean
    type?: boolean
    title?: boolean
    subtitle?: boolean
    tags?: boolean
    score?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["searchDocument"]>

  export type SearchDocumentSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    entityId?: boolean
    type?: boolean
    title?: boolean
    subtitle?: boolean
    tags?: boolean
    score?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["searchDocument"]>

  export type SearchDocumentSelectScalar = {
    id?: boolean
    entityId?: boolean
    type?: boolean
    title?: boolean
    subtitle?: boolean
    tags?: boolean
    score?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type SearchDocumentOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "entityId" | "type" | "title" | "subtitle" | "tags" | "score" | "createdAt" | "updatedAt", ExtArgs["result"]["searchDocument"]>

  export type $SearchDocumentPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "SearchDocument"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      entityId: string
      type: string
      title: string
      subtitle: string | null
      tags: string[]
      score: number
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["searchDocument"]>
    composites: {}
  }

  type SearchDocumentGetPayload<S extends boolean | null | undefined | SearchDocumentDefaultArgs> = $Result.GetResult<Prisma.$SearchDocumentPayload, S>

  type SearchDocumentCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<SearchDocumentFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: SearchDocumentCountAggregateInputType | true
    }

  export interface SearchDocumentDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['SearchDocument'], meta: { name: 'SearchDocument' } }
    /**
     * Find zero or one SearchDocument that matches the filter.
     * @param {SearchDocumentFindUniqueArgs} args - Arguments to find a SearchDocument
     * @example
     * // Get one SearchDocument
     * const searchDocument = await prisma.searchDocument.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends SearchDocumentFindUniqueArgs>(args: SelectSubset<T, SearchDocumentFindUniqueArgs<ExtArgs>>): Prisma__SearchDocumentClient<$Result.GetResult<Prisma.$SearchDocumentPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one SearchDocument that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {SearchDocumentFindUniqueOrThrowArgs} args - Arguments to find a SearchDocument
     * @example
     * // Get one SearchDocument
     * const searchDocument = await prisma.searchDocument.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends SearchDocumentFindUniqueOrThrowArgs>(args: SelectSubset<T, SearchDocumentFindUniqueOrThrowArgs<ExtArgs>>): Prisma__SearchDocumentClient<$Result.GetResult<Prisma.$SearchDocumentPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first SearchDocument that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SearchDocumentFindFirstArgs} args - Arguments to find a SearchDocument
     * @example
     * // Get one SearchDocument
     * const searchDocument = await prisma.searchDocument.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends SearchDocumentFindFirstArgs>(args?: SelectSubset<T, SearchDocumentFindFirstArgs<ExtArgs>>): Prisma__SearchDocumentClient<$Result.GetResult<Prisma.$SearchDocumentPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first SearchDocument that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SearchDocumentFindFirstOrThrowArgs} args - Arguments to find a SearchDocument
     * @example
     * // Get one SearchDocument
     * const searchDocument = await prisma.searchDocument.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends SearchDocumentFindFirstOrThrowArgs>(args?: SelectSubset<T, SearchDocumentFindFirstOrThrowArgs<ExtArgs>>): Prisma__SearchDocumentClient<$Result.GetResult<Prisma.$SearchDocumentPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more SearchDocuments that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SearchDocumentFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all SearchDocuments
     * const searchDocuments = await prisma.searchDocument.findMany()
     * 
     * // Get first 10 SearchDocuments
     * const searchDocuments = await prisma.searchDocument.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const searchDocumentWithIdOnly = await prisma.searchDocument.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends SearchDocumentFindManyArgs>(args?: SelectSubset<T, SearchDocumentFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SearchDocumentPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a SearchDocument.
     * @param {SearchDocumentCreateArgs} args - Arguments to create a SearchDocument.
     * @example
     * // Create one SearchDocument
     * const SearchDocument = await prisma.searchDocument.create({
     *   data: {
     *     // ... data to create a SearchDocument
     *   }
     * })
     * 
     */
    create<T extends SearchDocumentCreateArgs>(args: SelectSubset<T, SearchDocumentCreateArgs<ExtArgs>>): Prisma__SearchDocumentClient<$Result.GetResult<Prisma.$SearchDocumentPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many SearchDocuments.
     * @param {SearchDocumentCreateManyArgs} args - Arguments to create many SearchDocuments.
     * @example
     * // Create many SearchDocuments
     * const searchDocument = await prisma.searchDocument.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends SearchDocumentCreateManyArgs>(args?: SelectSubset<T, SearchDocumentCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many SearchDocuments and returns the data saved in the database.
     * @param {SearchDocumentCreateManyAndReturnArgs} args - Arguments to create many SearchDocuments.
     * @example
     * // Create many SearchDocuments
     * const searchDocument = await prisma.searchDocument.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many SearchDocuments and only return the `id`
     * const searchDocumentWithIdOnly = await prisma.searchDocument.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends SearchDocumentCreateManyAndReturnArgs>(args?: SelectSubset<T, SearchDocumentCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SearchDocumentPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a SearchDocument.
     * @param {SearchDocumentDeleteArgs} args - Arguments to delete one SearchDocument.
     * @example
     * // Delete one SearchDocument
     * const SearchDocument = await prisma.searchDocument.delete({
     *   where: {
     *     // ... filter to delete one SearchDocument
     *   }
     * })
     * 
     */
    delete<T extends SearchDocumentDeleteArgs>(args: SelectSubset<T, SearchDocumentDeleteArgs<ExtArgs>>): Prisma__SearchDocumentClient<$Result.GetResult<Prisma.$SearchDocumentPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one SearchDocument.
     * @param {SearchDocumentUpdateArgs} args - Arguments to update one SearchDocument.
     * @example
     * // Update one SearchDocument
     * const searchDocument = await prisma.searchDocument.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends SearchDocumentUpdateArgs>(args: SelectSubset<T, SearchDocumentUpdateArgs<ExtArgs>>): Prisma__SearchDocumentClient<$Result.GetResult<Prisma.$SearchDocumentPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more SearchDocuments.
     * @param {SearchDocumentDeleteManyArgs} args - Arguments to filter SearchDocuments to delete.
     * @example
     * // Delete a few SearchDocuments
     * const { count } = await prisma.searchDocument.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends SearchDocumentDeleteManyArgs>(args?: SelectSubset<T, SearchDocumentDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more SearchDocuments.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SearchDocumentUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many SearchDocuments
     * const searchDocument = await prisma.searchDocument.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends SearchDocumentUpdateManyArgs>(args: SelectSubset<T, SearchDocumentUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more SearchDocuments and returns the data updated in the database.
     * @param {SearchDocumentUpdateManyAndReturnArgs} args - Arguments to update many SearchDocuments.
     * @example
     * // Update many SearchDocuments
     * const searchDocument = await prisma.searchDocument.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more SearchDocuments and only return the `id`
     * const searchDocumentWithIdOnly = await prisma.searchDocument.updateManyAndReturn({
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
    updateManyAndReturn<T extends SearchDocumentUpdateManyAndReturnArgs>(args: SelectSubset<T, SearchDocumentUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SearchDocumentPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one SearchDocument.
     * @param {SearchDocumentUpsertArgs} args - Arguments to update or create a SearchDocument.
     * @example
     * // Update or create a SearchDocument
     * const searchDocument = await prisma.searchDocument.upsert({
     *   create: {
     *     // ... data to create a SearchDocument
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the SearchDocument we want to update
     *   }
     * })
     */
    upsert<T extends SearchDocumentUpsertArgs>(args: SelectSubset<T, SearchDocumentUpsertArgs<ExtArgs>>): Prisma__SearchDocumentClient<$Result.GetResult<Prisma.$SearchDocumentPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of SearchDocuments.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SearchDocumentCountArgs} args - Arguments to filter SearchDocuments to count.
     * @example
     * // Count the number of SearchDocuments
     * const count = await prisma.searchDocument.count({
     *   where: {
     *     // ... the filter for the SearchDocuments we want to count
     *   }
     * })
    **/
    count<T extends SearchDocumentCountArgs>(
      args?: Subset<T, SearchDocumentCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], SearchDocumentCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a SearchDocument.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SearchDocumentAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends SearchDocumentAggregateArgs>(args: Subset<T, SearchDocumentAggregateArgs>): Prisma.PrismaPromise<GetSearchDocumentAggregateType<T>>

    /**
     * Group by SearchDocument.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SearchDocumentGroupByArgs} args - Group by arguments.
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
      T extends SearchDocumentGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: SearchDocumentGroupByArgs['orderBy'] }
        : { orderBy?: SearchDocumentGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, SearchDocumentGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetSearchDocumentGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the SearchDocument model
   */
  readonly fields: SearchDocumentFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for SearchDocument.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__SearchDocumentClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the SearchDocument model
   */
  interface SearchDocumentFieldRefs {
    readonly id: FieldRef<"SearchDocument", 'String'>
    readonly entityId: FieldRef<"SearchDocument", 'String'>
    readonly type: FieldRef<"SearchDocument", 'String'>
    readonly title: FieldRef<"SearchDocument", 'String'>
    readonly subtitle: FieldRef<"SearchDocument", 'String'>
    readonly tags: FieldRef<"SearchDocument", 'String[]'>
    readonly score: FieldRef<"SearchDocument", 'Float'>
    readonly createdAt: FieldRef<"SearchDocument", 'DateTime'>
    readonly updatedAt: FieldRef<"SearchDocument", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * SearchDocument findUnique
   */
  export type SearchDocumentFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchDocument
     */
    select?: SearchDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchDocument
     */
    omit?: SearchDocumentOmit<ExtArgs> | null
    /**
     * Filter, which SearchDocument to fetch.
     */
    where: SearchDocumentWhereUniqueInput
  }

  /**
   * SearchDocument findUniqueOrThrow
   */
  export type SearchDocumentFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchDocument
     */
    select?: SearchDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchDocument
     */
    omit?: SearchDocumentOmit<ExtArgs> | null
    /**
     * Filter, which SearchDocument to fetch.
     */
    where: SearchDocumentWhereUniqueInput
  }

  /**
   * SearchDocument findFirst
   */
  export type SearchDocumentFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchDocument
     */
    select?: SearchDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchDocument
     */
    omit?: SearchDocumentOmit<ExtArgs> | null
    /**
     * Filter, which SearchDocument to fetch.
     */
    where?: SearchDocumentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SearchDocuments to fetch.
     */
    orderBy?: SearchDocumentOrderByWithRelationInput | SearchDocumentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for SearchDocuments.
     */
    cursor?: SearchDocumentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SearchDocuments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SearchDocuments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of SearchDocuments.
     */
    distinct?: SearchDocumentScalarFieldEnum | SearchDocumentScalarFieldEnum[]
  }

  /**
   * SearchDocument findFirstOrThrow
   */
  export type SearchDocumentFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchDocument
     */
    select?: SearchDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchDocument
     */
    omit?: SearchDocumentOmit<ExtArgs> | null
    /**
     * Filter, which SearchDocument to fetch.
     */
    where?: SearchDocumentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SearchDocuments to fetch.
     */
    orderBy?: SearchDocumentOrderByWithRelationInput | SearchDocumentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for SearchDocuments.
     */
    cursor?: SearchDocumentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SearchDocuments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SearchDocuments.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of SearchDocuments.
     */
    distinct?: SearchDocumentScalarFieldEnum | SearchDocumentScalarFieldEnum[]
  }

  /**
   * SearchDocument findMany
   */
  export type SearchDocumentFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchDocument
     */
    select?: SearchDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchDocument
     */
    omit?: SearchDocumentOmit<ExtArgs> | null
    /**
     * Filter, which SearchDocuments to fetch.
     */
    where?: SearchDocumentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SearchDocuments to fetch.
     */
    orderBy?: SearchDocumentOrderByWithRelationInput | SearchDocumentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing SearchDocuments.
     */
    cursor?: SearchDocumentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SearchDocuments from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SearchDocuments.
     */
    skip?: number
    distinct?: SearchDocumentScalarFieldEnum | SearchDocumentScalarFieldEnum[]
  }

  /**
   * SearchDocument create
   */
  export type SearchDocumentCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchDocument
     */
    select?: SearchDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchDocument
     */
    omit?: SearchDocumentOmit<ExtArgs> | null
    /**
     * The data needed to create a SearchDocument.
     */
    data: XOR<SearchDocumentCreateInput, SearchDocumentUncheckedCreateInput>
  }

  /**
   * SearchDocument createMany
   */
  export type SearchDocumentCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many SearchDocuments.
     */
    data: SearchDocumentCreateManyInput | SearchDocumentCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * SearchDocument createManyAndReturn
   */
  export type SearchDocumentCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchDocument
     */
    select?: SearchDocumentSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the SearchDocument
     */
    omit?: SearchDocumentOmit<ExtArgs> | null
    /**
     * The data used to create many SearchDocuments.
     */
    data: SearchDocumentCreateManyInput | SearchDocumentCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * SearchDocument update
   */
  export type SearchDocumentUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchDocument
     */
    select?: SearchDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchDocument
     */
    omit?: SearchDocumentOmit<ExtArgs> | null
    /**
     * The data needed to update a SearchDocument.
     */
    data: XOR<SearchDocumentUpdateInput, SearchDocumentUncheckedUpdateInput>
    /**
     * Choose, which SearchDocument to update.
     */
    where: SearchDocumentWhereUniqueInput
  }

  /**
   * SearchDocument updateMany
   */
  export type SearchDocumentUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update SearchDocuments.
     */
    data: XOR<SearchDocumentUpdateManyMutationInput, SearchDocumentUncheckedUpdateManyInput>
    /**
     * Filter which SearchDocuments to update
     */
    where?: SearchDocumentWhereInput
    /**
     * Limit how many SearchDocuments to update.
     */
    limit?: number
  }

  /**
   * SearchDocument updateManyAndReturn
   */
  export type SearchDocumentUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchDocument
     */
    select?: SearchDocumentSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the SearchDocument
     */
    omit?: SearchDocumentOmit<ExtArgs> | null
    /**
     * The data used to update SearchDocuments.
     */
    data: XOR<SearchDocumentUpdateManyMutationInput, SearchDocumentUncheckedUpdateManyInput>
    /**
     * Filter which SearchDocuments to update
     */
    where?: SearchDocumentWhereInput
    /**
     * Limit how many SearchDocuments to update.
     */
    limit?: number
  }

  /**
   * SearchDocument upsert
   */
  export type SearchDocumentUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchDocument
     */
    select?: SearchDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchDocument
     */
    omit?: SearchDocumentOmit<ExtArgs> | null
    /**
     * The filter to search for the SearchDocument to update in case it exists.
     */
    where: SearchDocumentWhereUniqueInput
    /**
     * In case the SearchDocument found by the `where` argument doesn't exist, create a new SearchDocument with this data.
     */
    create: XOR<SearchDocumentCreateInput, SearchDocumentUncheckedCreateInput>
    /**
     * In case the SearchDocument was found with the provided `where` argument, update it with this data.
     */
    update: XOR<SearchDocumentUpdateInput, SearchDocumentUncheckedUpdateInput>
  }

  /**
   * SearchDocument delete
   */
  export type SearchDocumentDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchDocument
     */
    select?: SearchDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchDocument
     */
    omit?: SearchDocumentOmit<ExtArgs> | null
    /**
     * Filter which SearchDocument to delete.
     */
    where: SearchDocumentWhereUniqueInput
  }

  /**
   * SearchDocument deleteMany
   */
  export type SearchDocumentDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which SearchDocuments to delete
     */
    where?: SearchDocumentWhereInput
    /**
     * Limit how many SearchDocuments to delete.
     */
    limit?: number
  }

  /**
   * SearchDocument without action
   */
  export type SearchDocumentDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchDocument
     */
    select?: SearchDocumentSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchDocument
     */
    omit?: SearchDocumentOmit<ExtArgs> | null
  }


  /**
   * Model SearchEventOperation
   */

  export type AggregateSearchEventOperation = {
    _count: SearchEventOperationCountAggregateOutputType | null
    _avg: SearchEventOperationAvgAggregateOutputType | null
    _sum: SearchEventOperationSumAggregateOutputType | null
    _min: SearchEventOperationMinAggregateOutputType | null
    _max: SearchEventOperationMaxAggregateOutputType | null
  }

  export type SearchEventOperationAvgAggregateOutputType = {
    lagMs: number | null
  }

  export type SearchEventOperationSumAggregateOutputType = {
    lagMs: number | null
  }

  export type SearchEventOperationMinAggregateOutputType = {
    eventId: string | null
    lagMs: number | null
    processedAt: Date | null
  }

  export type SearchEventOperationMaxAggregateOutputType = {
    eventId: string | null
    lagMs: number | null
    processedAt: Date | null
  }

  export type SearchEventOperationCountAggregateOutputType = {
    eventId: number
    lagMs: number
    processedAt: number
    _all: number
  }


  export type SearchEventOperationAvgAggregateInputType = {
    lagMs?: true
  }

  export type SearchEventOperationSumAggregateInputType = {
    lagMs?: true
  }

  export type SearchEventOperationMinAggregateInputType = {
    eventId?: true
    lagMs?: true
    processedAt?: true
  }

  export type SearchEventOperationMaxAggregateInputType = {
    eventId?: true
    lagMs?: true
    processedAt?: true
  }

  export type SearchEventOperationCountAggregateInputType = {
    eventId?: true
    lagMs?: true
    processedAt?: true
    _all?: true
  }

  export type SearchEventOperationAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which SearchEventOperation to aggregate.
     */
    where?: SearchEventOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SearchEventOperations to fetch.
     */
    orderBy?: SearchEventOperationOrderByWithRelationInput | SearchEventOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: SearchEventOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SearchEventOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SearchEventOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned SearchEventOperations
    **/
    _count?: true | SearchEventOperationCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: SearchEventOperationAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: SearchEventOperationSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: SearchEventOperationMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: SearchEventOperationMaxAggregateInputType
  }

  export type GetSearchEventOperationAggregateType<T extends SearchEventOperationAggregateArgs> = {
        [P in keyof T & keyof AggregateSearchEventOperation]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateSearchEventOperation[P]>
      : GetScalarType<T[P], AggregateSearchEventOperation[P]>
  }




  export type SearchEventOperationGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: SearchEventOperationWhereInput
    orderBy?: SearchEventOperationOrderByWithAggregationInput | SearchEventOperationOrderByWithAggregationInput[]
    by: SearchEventOperationScalarFieldEnum[] | SearchEventOperationScalarFieldEnum
    having?: SearchEventOperationScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: SearchEventOperationCountAggregateInputType | true
    _avg?: SearchEventOperationAvgAggregateInputType
    _sum?: SearchEventOperationSumAggregateInputType
    _min?: SearchEventOperationMinAggregateInputType
    _max?: SearchEventOperationMaxAggregateInputType
  }

  export type SearchEventOperationGroupByOutputType = {
    eventId: string
    lagMs: number
    processedAt: Date
    _count: SearchEventOperationCountAggregateOutputType | null
    _avg: SearchEventOperationAvgAggregateOutputType | null
    _sum: SearchEventOperationSumAggregateOutputType | null
    _min: SearchEventOperationMinAggregateOutputType | null
    _max: SearchEventOperationMaxAggregateOutputType | null
  }

  type GetSearchEventOperationGroupByPayload<T extends SearchEventOperationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<SearchEventOperationGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof SearchEventOperationGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], SearchEventOperationGroupByOutputType[P]>
            : GetScalarType<T[P], SearchEventOperationGroupByOutputType[P]>
        }
      >
    >


  export type SearchEventOperationSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    eventId?: boolean
    lagMs?: boolean
    processedAt?: boolean
  }, ExtArgs["result"]["searchEventOperation"]>

  export type SearchEventOperationSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    eventId?: boolean
    lagMs?: boolean
    processedAt?: boolean
  }, ExtArgs["result"]["searchEventOperation"]>

  export type SearchEventOperationSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    eventId?: boolean
    lagMs?: boolean
    processedAt?: boolean
  }, ExtArgs["result"]["searchEventOperation"]>

  export type SearchEventOperationSelectScalar = {
    eventId?: boolean
    lagMs?: boolean
    processedAt?: boolean
  }

  export type SearchEventOperationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"eventId" | "lagMs" | "processedAt", ExtArgs["result"]["searchEventOperation"]>

  export type $SearchEventOperationPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "SearchEventOperation"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      eventId: string
      lagMs: number
      processedAt: Date
    }, ExtArgs["result"]["searchEventOperation"]>
    composites: {}
  }

  type SearchEventOperationGetPayload<S extends boolean | null | undefined | SearchEventOperationDefaultArgs> = $Result.GetResult<Prisma.$SearchEventOperationPayload, S>

  type SearchEventOperationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<SearchEventOperationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: SearchEventOperationCountAggregateInputType | true
    }

  export interface SearchEventOperationDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['SearchEventOperation'], meta: { name: 'SearchEventOperation' } }
    /**
     * Find zero or one SearchEventOperation that matches the filter.
     * @param {SearchEventOperationFindUniqueArgs} args - Arguments to find a SearchEventOperation
     * @example
     * // Get one SearchEventOperation
     * const searchEventOperation = await prisma.searchEventOperation.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends SearchEventOperationFindUniqueArgs>(args: SelectSubset<T, SearchEventOperationFindUniqueArgs<ExtArgs>>): Prisma__SearchEventOperationClient<$Result.GetResult<Prisma.$SearchEventOperationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one SearchEventOperation that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {SearchEventOperationFindUniqueOrThrowArgs} args - Arguments to find a SearchEventOperation
     * @example
     * // Get one SearchEventOperation
     * const searchEventOperation = await prisma.searchEventOperation.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends SearchEventOperationFindUniqueOrThrowArgs>(args: SelectSubset<T, SearchEventOperationFindUniqueOrThrowArgs<ExtArgs>>): Prisma__SearchEventOperationClient<$Result.GetResult<Prisma.$SearchEventOperationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first SearchEventOperation that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SearchEventOperationFindFirstArgs} args - Arguments to find a SearchEventOperation
     * @example
     * // Get one SearchEventOperation
     * const searchEventOperation = await prisma.searchEventOperation.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends SearchEventOperationFindFirstArgs>(args?: SelectSubset<T, SearchEventOperationFindFirstArgs<ExtArgs>>): Prisma__SearchEventOperationClient<$Result.GetResult<Prisma.$SearchEventOperationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first SearchEventOperation that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SearchEventOperationFindFirstOrThrowArgs} args - Arguments to find a SearchEventOperation
     * @example
     * // Get one SearchEventOperation
     * const searchEventOperation = await prisma.searchEventOperation.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends SearchEventOperationFindFirstOrThrowArgs>(args?: SelectSubset<T, SearchEventOperationFindFirstOrThrowArgs<ExtArgs>>): Prisma__SearchEventOperationClient<$Result.GetResult<Prisma.$SearchEventOperationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more SearchEventOperations that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SearchEventOperationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all SearchEventOperations
     * const searchEventOperations = await prisma.searchEventOperation.findMany()
     * 
     * // Get first 10 SearchEventOperations
     * const searchEventOperations = await prisma.searchEventOperation.findMany({ take: 10 })
     * 
     * // Only select the `eventId`
     * const searchEventOperationWithEventIdOnly = await prisma.searchEventOperation.findMany({ select: { eventId: true } })
     * 
     */
    findMany<T extends SearchEventOperationFindManyArgs>(args?: SelectSubset<T, SearchEventOperationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SearchEventOperationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a SearchEventOperation.
     * @param {SearchEventOperationCreateArgs} args - Arguments to create a SearchEventOperation.
     * @example
     * // Create one SearchEventOperation
     * const SearchEventOperation = await prisma.searchEventOperation.create({
     *   data: {
     *     // ... data to create a SearchEventOperation
     *   }
     * })
     * 
     */
    create<T extends SearchEventOperationCreateArgs>(args: SelectSubset<T, SearchEventOperationCreateArgs<ExtArgs>>): Prisma__SearchEventOperationClient<$Result.GetResult<Prisma.$SearchEventOperationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many SearchEventOperations.
     * @param {SearchEventOperationCreateManyArgs} args - Arguments to create many SearchEventOperations.
     * @example
     * // Create many SearchEventOperations
     * const searchEventOperation = await prisma.searchEventOperation.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends SearchEventOperationCreateManyArgs>(args?: SelectSubset<T, SearchEventOperationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many SearchEventOperations and returns the data saved in the database.
     * @param {SearchEventOperationCreateManyAndReturnArgs} args - Arguments to create many SearchEventOperations.
     * @example
     * // Create many SearchEventOperations
     * const searchEventOperation = await prisma.searchEventOperation.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many SearchEventOperations and only return the `eventId`
     * const searchEventOperationWithEventIdOnly = await prisma.searchEventOperation.createManyAndReturn({
     *   select: { eventId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends SearchEventOperationCreateManyAndReturnArgs>(args?: SelectSubset<T, SearchEventOperationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SearchEventOperationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a SearchEventOperation.
     * @param {SearchEventOperationDeleteArgs} args - Arguments to delete one SearchEventOperation.
     * @example
     * // Delete one SearchEventOperation
     * const SearchEventOperation = await prisma.searchEventOperation.delete({
     *   where: {
     *     // ... filter to delete one SearchEventOperation
     *   }
     * })
     * 
     */
    delete<T extends SearchEventOperationDeleteArgs>(args: SelectSubset<T, SearchEventOperationDeleteArgs<ExtArgs>>): Prisma__SearchEventOperationClient<$Result.GetResult<Prisma.$SearchEventOperationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one SearchEventOperation.
     * @param {SearchEventOperationUpdateArgs} args - Arguments to update one SearchEventOperation.
     * @example
     * // Update one SearchEventOperation
     * const searchEventOperation = await prisma.searchEventOperation.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends SearchEventOperationUpdateArgs>(args: SelectSubset<T, SearchEventOperationUpdateArgs<ExtArgs>>): Prisma__SearchEventOperationClient<$Result.GetResult<Prisma.$SearchEventOperationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more SearchEventOperations.
     * @param {SearchEventOperationDeleteManyArgs} args - Arguments to filter SearchEventOperations to delete.
     * @example
     * // Delete a few SearchEventOperations
     * const { count } = await prisma.searchEventOperation.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends SearchEventOperationDeleteManyArgs>(args?: SelectSubset<T, SearchEventOperationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more SearchEventOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SearchEventOperationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many SearchEventOperations
     * const searchEventOperation = await prisma.searchEventOperation.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends SearchEventOperationUpdateManyArgs>(args: SelectSubset<T, SearchEventOperationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more SearchEventOperations and returns the data updated in the database.
     * @param {SearchEventOperationUpdateManyAndReturnArgs} args - Arguments to update many SearchEventOperations.
     * @example
     * // Update many SearchEventOperations
     * const searchEventOperation = await prisma.searchEventOperation.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more SearchEventOperations and only return the `eventId`
     * const searchEventOperationWithEventIdOnly = await prisma.searchEventOperation.updateManyAndReturn({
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
    updateManyAndReturn<T extends SearchEventOperationUpdateManyAndReturnArgs>(args: SelectSubset<T, SearchEventOperationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SearchEventOperationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one SearchEventOperation.
     * @param {SearchEventOperationUpsertArgs} args - Arguments to update or create a SearchEventOperation.
     * @example
     * // Update or create a SearchEventOperation
     * const searchEventOperation = await prisma.searchEventOperation.upsert({
     *   create: {
     *     // ... data to create a SearchEventOperation
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the SearchEventOperation we want to update
     *   }
     * })
     */
    upsert<T extends SearchEventOperationUpsertArgs>(args: SelectSubset<T, SearchEventOperationUpsertArgs<ExtArgs>>): Prisma__SearchEventOperationClient<$Result.GetResult<Prisma.$SearchEventOperationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of SearchEventOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SearchEventOperationCountArgs} args - Arguments to filter SearchEventOperations to count.
     * @example
     * // Count the number of SearchEventOperations
     * const count = await prisma.searchEventOperation.count({
     *   where: {
     *     // ... the filter for the SearchEventOperations we want to count
     *   }
     * })
    **/
    count<T extends SearchEventOperationCountArgs>(
      args?: Subset<T, SearchEventOperationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], SearchEventOperationCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a SearchEventOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SearchEventOperationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends SearchEventOperationAggregateArgs>(args: Subset<T, SearchEventOperationAggregateArgs>): Prisma.PrismaPromise<GetSearchEventOperationAggregateType<T>>

    /**
     * Group by SearchEventOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SearchEventOperationGroupByArgs} args - Group by arguments.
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
      T extends SearchEventOperationGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: SearchEventOperationGroupByArgs['orderBy'] }
        : { orderBy?: SearchEventOperationGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, SearchEventOperationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetSearchEventOperationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the SearchEventOperation model
   */
  readonly fields: SearchEventOperationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for SearchEventOperation.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__SearchEventOperationClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the SearchEventOperation model
   */
  interface SearchEventOperationFieldRefs {
    readonly eventId: FieldRef<"SearchEventOperation", 'String'>
    readonly lagMs: FieldRef<"SearchEventOperation", 'Int'>
    readonly processedAt: FieldRef<"SearchEventOperation", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * SearchEventOperation findUnique
   */
  export type SearchEventOperationFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchEventOperation
     */
    select?: SearchEventOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchEventOperation
     */
    omit?: SearchEventOperationOmit<ExtArgs> | null
    /**
     * Filter, which SearchEventOperation to fetch.
     */
    where: SearchEventOperationWhereUniqueInput
  }

  /**
   * SearchEventOperation findUniqueOrThrow
   */
  export type SearchEventOperationFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchEventOperation
     */
    select?: SearchEventOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchEventOperation
     */
    omit?: SearchEventOperationOmit<ExtArgs> | null
    /**
     * Filter, which SearchEventOperation to fetch.
     */
    where: SearchEventOperationWhereUniqueInput
  }

  /**
   * SearchEventOperation findFirst
   */
  export type SearchEventOperationFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchEventOperation
     */
    select?: SearchEventOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchEventOperation
     */
    omit?: SearchEventOperationOmit<ExtArgs> | null
    /**
     * Filter, which SearchEventOperation to fetch.
     */
    where?: SearchEventOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SearchEventOperations to fetch.
     */
    orderBy?: SearchEventOperationOrderByWithRelationInput | SearchEventOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for SearchEventOperations.
     */
    cursor?: SearchEventOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SearchEventOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SearchEventOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of SearchEventOperations.
     */
    distinct?: SearchEventOperationScalarFieldEnum | SearchEventOperationScalarFieldEnum[]
  }

  /**
   * SearchEventOperation findFirstOrThrow
   */
  export type SearchEventOperationFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchEventOperation
     */
    select?: SearchEventOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchEventOperation
     */
    omit?: SearchEventOperationOmit<ExtArgs> | null
    /**
     * Filter, which SearchEventOperation to fetch.
     */
    where?: SearchEventOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SearchEventOperations to fetch.
     */
    orderBy?: SearchEventOperationOrderByWithRelationInput | SearchEventOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for SearchEventOperations.
     */
    cursor?: SearchEventOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SearchEventOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SearchEventOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of SearchEventOperations.
     */
    distinct?: SearchEventOperationScalarFieldEnum | SearchEventOperationScalarFieldEnum[]
  }

  /**
   * SearchEventOperation findMany
   */
  export type SearchEventOperationFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchEventOperation
     */
    select?: SearchEventOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchEventOperation
     */
    omit?: SearchEventOperationOmit<ExtArgs> | null
    /**
     * Filter, which SearchEventOperations to fetch.
     */
    where?: SearchEventOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of SearchEventOperations to fetch.
     */
    orderBy?: SearchEventOperationOrderByWithRelationInput | SearchEventOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing SearchEventOperations.
     */
    cursor?: SearchEventOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` SearchEventOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` SearchEventOperations.
     */
    skip?: number
    distinct?: SearchEventOperationScalarFieldEnum | SearchEventOperationScalarFieldEnum[]
  }

  /**
   * SearchEventOperation create
   */
  export type SearchEventOperationCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchEventOperation
     */
    select?: SearchEventOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchEventOperation
     */
    omit?: SearchEventOperationOmit<ExtArgs> | null
    /**
     * The data needed to create a SearchEventOperation.
     */
    data: XOR<SearchEventOperationCreateInput, SearchEventOperationUncheckedCreateInput>
  }

  /**
   * SearchEventOperation createMany
   */
  export type SearchEventOperationCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many SearchEventOperations.
     */
    data: SearchEventOperationCreateManyInput | SearchEventOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * SearchEventOperation createManyAndReturn
   */
  export type SearchEventOperationCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchEventOperation
     */
    select?: SearchEventOperationSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the SearchEventOperation
     */
    omit?: SearchEventOperationOmit<ExtArgs> | null
    /**
     * The data used to create many SearchEventOperations.
     */
    data: SearchEventOperationCreateManyInput | SearchEventOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * SearchEventOperation update
   */
  export type SearchEventOperationUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchEventOperation
     */
    select?: SearchEventOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchEventOperation
     */
    omit?: SearchEventOperationOmit<ExtArgs> | null
    /**
     * The data needed to update a SearchEventOperation.
     */
    data: XOR<SearchEventOperationUpdateInput, SearchEventOperationUncheckedUpdateInput>
    /**
     * Choose, which SearchEventOperation to update.
     */
    where: SearchEventOperationWhereUniqueInput
  }

  /**
   * SearchEventOperation updateMany
   */
  export type SearchEventOperationUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update SearchEventOperations.
     */
    data: XOR<SearchEventOperationUpdateManyMutationInput, SearchEventOperationUncheckedUpdateManyInput>
    /**
     * Filter which SearchEventOperations to update
     */
    where?: SearchEventOperationWhereInput
    /**
     * Limit how many SearchEventOperations to update.
     */
    limit?: number
  }

  /**
   * SearchEventOperation updateManyAndReturn
   */
  export type SearchEventOperationUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchEventOperation
     */
    select?: SearchEventOperationSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the SearchEventOperation
     */
    omit?: SearchEventOperationOmit<ExtArgs> | null
    /**
     * The data used to update SearchEventOperations.
     */
    data: XOR<SearchEventOperationUpdateManyMutationInput, SearchEventOperationUncheckedUpdateManyInput>
    /**
     * Filter which SearchEventOperations to update
     */
    where?: SearchEventOperationWhereInput
    /**
     * Limit how many SearchEventOperations to update.
     */
    limit?: number
  }

  /**
   * SearchEventOperation upsert
   */
  export type SearchEventOperationUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchEventOperation
     */
    select?: SearchEventOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchEventOperation
     */
    omit?: SearchEventOperationOmit<ExtArgs> | null
    /**
     * The filter to search for the SearchEventOperation to update in case it exists.
     */
    where: SearchEventOperationWhereUniqueInput
    /**
     * In case the SearchEventOperation found by the `where` argument doesn't exist, create a new SearchEventOperation with this data.
     */
    create: XOR<SearchEventOperationCreateInput, SearchEventOperationUncheckedCreateInput>
    /**
     * In case the SearchEventOperation was found with the provided `where` argument, update it with this data.
     */
    update: XOR<SearchEventOperationUpdateInput, SearchEventOperationUncheckedUpdateInput>
  }

  /**
   * SearchEventOperation delete
   */
  export type SearchEventOperationDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchEventOperation
     */
    select?: SearchEventOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchEventOperation
     */
    omit?: SearchEventOperationOmit<ExtArgs> | null
    /**
     * Filter which SearchEventOperation to delete.
     */
    where: SearchEventOperationWhereUniqueInput
  }

  /**
   * SearchEventOperation deleteMany
   */
  export type SearchEventOperationDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which SearchEventOperations to delete
     */
    where?: SearchEventOperationWhereInput
    /**
     * Limit how many SearchEventOperations to delete.
     */
    limit?: number
  }

  /**
   * SearchEventOperation without action
   */
  export type SearchEventOperationDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the SearchEventOperation
     */
    select?: SearchEventOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the SearchEventOperation
     */
    omit?: SearchEventOperationOmit<ExtArgs> | null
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


  export const SearchDocumentScalarFieldEnum: {
    id: 'id',
    entityId: 'entityId',
    type: 'type',
    title: 'title',
    subtitle: 'subtitle',
    tags: 'tags',
    score: 'score',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type SearchDocumentScalarFieldEnum = (typeof SearchDocumentScalarFieldEnum)[keyof typeof SearchDocumentScalarFieldEnum]


  export const SearchEventOperationScalarFieldEnum: {
    eventId: 'eventId',
    lagMs: 'lagMs',
    processedAt: 'processedAt'
  };

  export type SearchEventOperationScalarFieldEnum = (typeof SearchEventOperationScalarFieldEnum)[keyof typeof SearchEventOperationScalarFieldEnum]


  export const SortOrder: {
    asc: 'asc',
    desc: 'desc'
  };

  export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder]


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


  export type SearchDocumentWhereInput = {
    AND?: SearchDocumentWhereInput | SearchDocumentWhereInput[]
    OR?: SearchDocumentWhereInput[]
    NOT?: SearchDocumentWhereInput | SearchDocumentWhereInput[]
    id?: UuidFilter<"SearchDocument"> | string
    entityId?: StringFilter<"SearchDocument"> | string
    type?: StringFilter<"SearchDocument"> | string
    title?: StringFilter<"SearchDocument"> | string
    subtitle?: StringNullableFilter<"SearchDocument"> | string | null
    tags?: StringNullableListFilter<"SearchDocument">
    score?: FloatFilter<"SearchDocument"> | number
    createdAt?: DateTimeFilter<"SearchDocument"> | Date | string
    updatedAt?: DateTimeFilter<"SearchDocument"> | Date | string
  }

  export type SearchDocumentOrderByWithRelationInput = {
    id?: SortOrder
    entityId?: SortOrder
    type?: SortOrder
    title?: SortOrder
    subtitle?: SortOrderInput | SortOrder
    tags?: SortOrder
    score?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type SearchDocumentWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    type_entityId?: SearchDocumentTypeEntityIdCompoundUniqueInput
    AND?: SearchDocumentWhereInput | SearchDocumentWhereInput[]
    OR?: SearchDocumentWhereInput[]
    NOT?: SearchDocumentWhereInput | SearchDocumentWhereInput[]
    entityId?: StringFilter<"SearchDocument"> | string
    type?: StringFilter<"SearchDocument"> | string
    title?: StringFilter<"SearchDocument"> | string
    subtitle?: StringNullableFilter<"SearchDocument"> | string | null
    tags?: StringNullableListFilter<"SearchDocument">
    score?: FloatFilter<"SearchDocument"> | number
    createdAt?: DateTimeFilter<"SearchDocument"> | Date | string
    updatedAt?: DateTimeFilter<"SearchDocument"> | Date | string
  }, "id" | "type_entityId">

  export type SearchDocumentOrderByWithAggregationInput = {
    id?: SortOrder
    entityId?: SortOrder
    type?: SortOrder
    title?: SortOrder
    subtitle?: SortOrderInput | SortOrder
    tags?: SortOrder
    score?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: SearchDocumentCountOrderByAggregateInput
    _avg?: SearchDocumentAvgOrderByAggregateInput
    _max?: SearchDocumentMaxOrderByAggregateInput
    _min?: SearchDocumentMinOrderByAggregateInput
    _sum?: SearchDocumentSumOrderByAggregateInput
  }

  export type SearchDocumentScalarWhereWithAggregatesInput = {
    AND?: SearchDocumentScalarWhereWithAggregatesInput | SearchDocumentScalarWhereWithAggregatesInput[]
    OR?: SearchDocumentScalarWhereWithAggregatesInput[]
    NOT?: SearchDocumentScalarWhereWithAggregatesInput | SearchDocumentScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"SearchDocument"> | string
    entityId?: StringWithAggregatesFilter<"SearchDocument"> | string
    type?: StringWithAggregatesFilter<"SearchDocument"> | string
    title?: StringWithAggregatesFilter<"SearchDocument"> | string
    subtitle?: StringNullableWithAggregatesFilter<"SearchDocument"> | string | null
    tags?: StringNullableListFilter<"SearchDocument">
    score?: FloatWithAggregatesFilter<"SearchDocument"> | number
    createdAt?: DateTimeWithAggregatesFilter<"SearchDocument"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"SearchDocument"> | Date | string
  }

  export type SearchEventOperationWhereInput = {
    AND?: SearchEventOperationWhereInput | SearchEventOperationWhereInput[]
    OR?: SearchEventOperationWhereInput[]
    NOT?: SearchEventOperationWhereInput | SearchEventOperationWhereInput[]
    eventId?: UuidFilter<"SearchEventOperation"> | string
    lagMs?: IntFilter<"SearchEventOperation"> | number
    processedAt?: DateTimeFilter<"SearchEventOperation"> | Date | string
  }

  export type SearchEventOperationOrderByWithRelationInput = {
    eventId?: SortOrder
    lagMs?: SortOrder
    processedAt?: SortOrder
  }

  export type SearchEventOperationWhereUniqueInput = Prisma.AtLeast<{
    eventId?: string
    AND?: SearchEventOperationWhereInput | SearchEventOperationWhereInput[]
    OR?: SearchEventOperationWhereInput[]
    NOT?: SearchEventOperationWhereInput | SearchEventOperationWhereInput[]
    lagMs?: IntFilter<"SearchEventOperation"> | number
    processedAt?: DateTimeFilter<"SearchEventOperation"> | Date | string
  }, "eventId">

  export type SearchEventOperationOrderByWithAggregationInput = {
    eventId?: SortOrder
    lagMs?: SortOrder
    processedAt?: SortOrder
    _count?: SearchEventOperationCountOrderByAggregateInput
    _avg?: SearchEventOperationAvgOrderByAggregateInput
    _max?: SearchEventOperationMaxOrderByAggregateInput
    _min?: SearchEventOperationMinOrderByAggregateInput
    _sum?: SearchEventOperationSumOrderByAggregateInput
  }

  export type SearchEventOperationScalarWhereWithAggregatesInput = {
    AND?: SearchEventOperationScalarWhereWithAggregatesInput | SearchEventOperationScalarWhereWithAggregatesInput[]
    OR?: SearchEventOperationScalarWhereWithAggregatesInput[]
    NOT?: SearchEventOperationScalarWhereWithAggregatesInput | SearchEventOperationScalarWhereWithAggregatesInput[]
    eventId?: UuidWithAggregatesFilter<"SearchEventOperation"> | string
    lagMs?: IntWithAggregatesFilter<"SearchEventOperation"> | number
    processedAt?: DateTimeWithAggregatesFilter<"SearchEventOperation"> | Date | string
  }

  export type SearchDocumentCreateInput = {
    id?: string
    entityId: string
    type: string
    title: string
    subtitle?: string | null
    tags?: SearchDocumentCreatetagsInput | string[]
    score?: number
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type SearchDocumentUncheckedCreateInput = {
    id?: string
    entityId: string
    type: string
    title: string
    subtitle?: string | null
    tags?: SearchDocumentCreatetagsInput | string[]
    score?: number
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type SearchDocumentUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    entityId?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    subtitle?: NullableStringFieldUpdateOperationsInput | string | null
    tags?: SearchDocumentUpdatetagsInput | string[]
    score?: FloatFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SearchDocumentUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    entityId?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    subtitle?: NullableStringFieldUpdateOperationsInput | string | null
    tags?: SearchDocumentUpdatetagsInput | string[]
    score?: FloatFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SearchDocumentCreateManyInput = {
    id?: string
    entityId: string
    type: string
    title: string
    subtitle?: string | null
    tags?: SearchDocumentCreatetagsInput | string[]
    score?: number
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type SearchDocumentUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    entityId?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    subtitle?: NullableStringFieldUpdateOperationsInput | string | null
    tags?: SearchDocumentUpdatetagsInput | string[]
    score?: FloatFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SearchDocumentUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    entityId?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    title?: StringFieldUpdateOperationsInput | string
    subtitle?: NullableStringFieldUpdateOperationsInput | string | null
    tags?: SearchDocumentUpdatetagsInput | string[]
    score?: FloatFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SearchEventOperationCreateInput = {
    eventId: string
    lagMs?: number
    processedAt?: Date | string
  }

  export type SearchEventOperationUncheckedCreateInput = {
    eventId: string
    lagMs?: number
    processedAt?: Date | string
  }

  export type SearchEventOperationUpdateInput = {
    eventId?: StringFieldUpdateOperationsInput | string
    lagMs?: IntFieldUpdateOperationsInput | number
    processedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SearchEventOperationUncheckedUpdateInput = {
    eventId?: StringFieldUpdateOperationsInput | string
    lagMs?: IntFieldUpdateOperationsInput | number
    processedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SearchEventOperationCreateManyInput = {
    eventId: string
    lagMs?: number
    processedAt?: Date | string
  }

  export type SearchEventOperationUpdateManyMutationInput = {
    eventId?: StringFieldUpdateOperationsInput | string
    lagMs?: IntFieldUpdateOperationsInput | number
    processedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SearchEventOperationUncheckedUpdateManyInput = {
    eventId?: StringFieldUpdateOperationsInput | string
    lagMs?: IntFieldUpdateOperationsInput | number
    processedAt?: DateTimeFieldUpdateOperationsInput | Date | string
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

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type SearchDocumentTypeEntityIdCompoundUniqueInput = {
    type: string
    entityId: string
  }

  export type SearchDocumentCountOrderByAggregateInput = {
    id?: SortOrder
    entityId?: SortOrder
    type?: SortOrder
    title?: SortOrder
    subtitle?: SortOrder
    tags?: SortOrder
    score?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type SearchDocumentAvgOrderByAggregateInput = {
    score?: SortOrder
  }

  export type SearchDocumentMaxOrderByAggregateInput = {
    id?: SortOrder
    entityId?: SortOrder
    type?: SortOrder
    title?: SortOrder
    subtitle?: SortOrder
    score?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type SearchDocumentMinOrderByAggregateInput = {
    id?: SortOrder
    entityId?: SortOrder
    type?: SortOrder
    title?: SortOrder
    subtitle?: SortOrder
    score?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type SearchDocumentSumOrderByAggregateInput = {
    score?: SortOrder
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

  export type SearchEventOperationCountOrderByAggregateInput = {
    eventId?: SortOrder
    lagMs?: SortOrder
    processedAt?: SortOrder
  }

  export type SearchEventOperationAvgOrderByAggregateInput = {
    lagMs?: SortOrder
  }

  export type SearchEventOperationMaxOrderByAggregateInput = {
    eventId?: SortOrder
    lagMs?: SortOrder
    processedAt?: SortOrder
  }

  export type SearchEventOperationMinOrderByAggregateInput = {
    eventId?: SortOrder
    lagMs?: SortOrder
    processedAt?: SortOrder
  }

  export type SearchEventOperationSumOrderByAggregateInput = {
    lagMs?: SortOrder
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

  export type SearchDocumentCreatetagsInput = {
    set: string[]
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type SearchDocumentUpdatetagsInput = {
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

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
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