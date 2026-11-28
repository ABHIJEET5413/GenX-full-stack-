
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
 * Model User
 * 
 */
export type User = $Result.DefaultSelection<Prisma.$UserPayload>
/**
 * Model UsernameChange
 * 
 */
export type UsernameChange = $Result.DefaultSelection<Prisma.$UsernameChangePayload>
/**
 * Model EmailOtp
 * 
 */
export type EmailOtp = $Result.DefaultSelection<Prisma.$EmailOtpPayload>
/**
 * Model TotpCredential
 * 
 */
export type TotpCredential = $Result.DefaultSelection<Prisma.$TotpCredentialPayload>
/**
 * Model PasswordCredential
 * 
 */
export type PasswordCredential = $Result.DefaultSelection<Prisma.$PasswordCredentialPayload>
/**
 * Model Session
 * 
 */
export type Session = $Result.DefaultSelection<Prisma.$SessionPayload>
/**
 * Model OutboxEvent
 * 
 */
export type OutboxEvent = $Result.DefaultSelection<Prisma.$OutboxEventPayload>
/**
 * Model OAuthAccount
 * 
 */
export type OAuthAccount = $Result.DefaultSelection<Prisma.$OAuthAccountPayload>
/**
 * Model PasskeyCredential
 * 
 */
export type PasskeyCredential = $Result.DefaultSelection<Prisma.$PasskeyCredentialPayload>
/**
 * Model PasskeyChallenge
 * 
 */
export type PasskeyChallenge = $Result.DefaultSelection<Prisma.$PasskeyChallengePayload>

/**
 * Enums
 */
export namespace $Enums {
  export const AccountType: {
  ANONYMOUS: 'ANONYMOUS',
  NORMAL: 'NORMAL'
};

export type AccountType = (typeof AccountType)[keyof typeof AccountType]

}

export type AccountType = $Enums.AccountType

export const AccountType: typeof $Enums.AccountType

/**
 * ##  Prisma Client ʲˢ
 *
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient()
 * // Fetch zero or more Users
 * const users = await prisma.user.findMany()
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
   * // Fetch zero or more Users
   * const users = await prisma.user.findMany()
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
   * `prisma.user`: Exposes CRUD operations for the **User** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Users
    * const users = await prisma.user.findMany()
    * ```
    */
  get user(): Prisma.UserDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.usernameChange`: Exposes CRUD operations for the **UsernameChange** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more UsernameChanges
    * const usernameChanges = await prisma.usernameChange.findMany()
    * ```
    */
  get usernameChange(): Prisma.UsernameChangeDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.emailOtp`: Exposes CRUD operations for the **EmailOtp** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more EmailOtps
    * const emailOtps = await prisma.emailOtp.findMany()
    * ```
    */
  get emailOtp(): Prisma.EmailOtpDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.totpCredential`: Exposes CRUD operations for the **TotpCredential** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more TotpCredentials
    * const totpCredentials = await prisma.totpCredential.findMany()
    * ```
    */
  get totpCredential(): Prisma.TotpCredentialDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.passwordCredential`: Exposes CRUD operations for the **PasswordCredential** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more PasswordCredentials
    * const passwordCredentials = await prisma.passwordCredential.findMany()
    * ```
    */
  get passwordCredential(): Prisma.PasswordCredentialDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.session`: Exposes CRUD operations for the **Session** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Sessions
    * const sessions = await prisma.session.findMany()
    * ```
    */
  get session(): Prisma.SessionDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.outboxEvent`: Exposes CRUD operations for the **OutboxEvent** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more OutboxEvents
    * const outboxEvents = await prisma.outboxEvent.findMany()
    * ```
    */
  get outboxEvent(): Prisma.OutboxEventDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.oAuthAccount`: Exposes CRUD operations for the **OAuthAccount** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more OAuthAccounts
    * const oAuthAccounts = await prisma.oAuthAccount.findMany()
    * ```
    */
  get oAuthAccount(): Prisma.OAuthAccountDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.passkeyCredential`: Exposes CRUD operations for the **PasskeyCredential** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more PasskeyCredentials
    * const passkeyCredentials = await prisma.passkeyCredential.findMany()
    * ```
    */
  get passkeyCredential(): Prisma.PasskeyCredentialDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.passkeyChallenge`: Exposes CRUD operations for the **PasskeyChallenge** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more PasskeyChallenges
    * const passkeyChallenges = await prisma.passkeyChallenge.findMany()
    * ```
    */
  get passkeyChallenge(): Prisma.PasskeyChallengeDelegate<ExtArgs, ClientOptions>;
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
    User: 'User',
    UsernameChange: 'UsernameChange',
    EmailOtp: 'EmailOtp',
    TotpCredential: 'TotpCredential',
    PasswordCredential: 'PasswordCredential',
    Session: 'Session',
    OutboxEvent: 'OutboxEvent',
    OAuthAccount: 'OAuthAccount',
    PasskeyCredential: 'PasskeyCredential',
    PasskeyChallenge: 'PasskeyChallenge'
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
      modelProps: "user" | "usernameChange" | "emailOtp" | "totpCredential" | "passwordCredential" | "session" | "outboxEvent" | "oAuthAccount" | "passkeyCredential" | "passkeyChallenge"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      User: {
        payload: Prisma.$UserPayload<ExtArgs>
        fields: Prisma.UserFieldRefs
        operations: {
          findUnique: {
            args: Prisma.UserFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.UserFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          findFirst: {
            args: Prisma.UserFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.UserFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          findMany: {
            args: Prisma.UserFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          create: {
            args: Prisma.UserCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          createMany: {
            args: Prisma.UserCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.UserCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          delete: {
            args: Prisma.UserDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          update: {
            args: Prisma.UserUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          deleteMany: {
            args: Prisma.UserDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.UserUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.UserUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>[]
          }
          upsert: {
            args: Prisma.UserUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UserPayload>
          }
          aggregate: {
            args: Prisma.UserAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateUser>
          }
          groupBy: {
            args: Prisma.UserGroupByArgs<ExtArgs>
            result: $Utils.Optional<UserGroupByOutputType>[]
          }
          count: {
            args: Prisma.UserCountArgs<ExtArgs>
            result: $Utils.Optional<UserCountAggregateOutputType> | number
          }
        }
      }
      UsernameChange: {
        payload: Prisma.$UsernameChangePayload<ExtArgs>
        fields: Prisma.UsernameChangeFieldRefs
        operations: {
          findUnique: {
            args: Prisma.UsernameChangeFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UsernameChangePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.UsernameChangeFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UsernameChangePayload>
          }
          findFirst: {
            args: Prisma.UsernameChangeFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UsernameChangePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.UsernameChangeFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UsernameChangePayload>
          }
          findMany: {
            args: Prisma.UsernameChangeFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UsernameChangePayload>[]
          }
          create: {
            args: Prisma.UsernameChangeCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UsernameChangePayload>
          }
          createMany: {
            args: Prisma.UsernameChangeCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.UsernameChangeCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UsernameChangePayload>[]
          }
          delete: {
            args: Prisma.UsernameChangeDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UsernameChangePayload>
          }
          update: {
            args: Prisma.UsernameChangeUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UsernameChangePayload>
          }
          deleteMany: {
            args: Prisma.UsernameChangeDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.UsernameChangeUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.UsernameChangeUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UsernameChangePayload>[]
          }
          upsert: {
            args: Prisma.UsernameChangeUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$UsernameChangePayload>
          }
          aggregate: {
            args: Prisma.UsernameChangeAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateUsernameChange>
          }
          groupBy: {
            args: Prisma.UsernameChangeGroupByArgs<ExtArgs>
            result: $Utils.Optional<UsernameChangeGroupByOutputType>[]
          }
          count: {
            args: Prisma.UsernameChangeCountArgs<ExtArgs>
            result: $Utils.Optional<UsernameChangeCountAggregateOutputType> | number
          }
        }
      }
      EmailOtp: {
        payload: Prisma.$EmailOtpPayload<ExtArgs>
        fields: Prisma.EmailOtpFieldRefs
        operations: {
          findUnique: {
            args: Prisma.EmailOtpFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.EmailOtpFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>
          }
          findFirst: {
            args: Prisma.EmailOtpFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.EmailOtpFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>
          }
          findMany: {
            args: Prisma.EmailOtpFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>[]
          }
          create: {
            args: Prisma.EmailOtpCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>
          }
          createMany: {
            args: Prisma.EmailOtpCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.EmailOtpCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>[]
          }
          delete: {
            args: Prisma.EmailOtpDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>
          }
          update: {
            args: Prisma.EmailOtpUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>
          }
          deleteMany: {
            args: Prisma.EmailOtpDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.EmailOtpUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.EmailOtpUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>[]
          }
          upsert: {
            args: Prisma.EmailOtpUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$EmailOtpPayload>
          }
          aggregate: {
            args: Prisma.EmailOtpAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateEmailOtp>
          }
          groupBy: {
            args: Prisma.EmailOtpGroupByArgs<ExtArgs>
            result: $Utils.Optional<EmailOtpGroupByOutputType>[]
          }
          count: {
            args: Prisma.EmailOtpCountArgs<ExtArgs>
            result: $Utils.Optional<EmailOtpCountAggregateOutputType> | number
          }
        }
      }
      TotpCredential: {
        payload: Prisma.$TotpCredentialPayload<ExtArgs>
        fields: Prisma.TotpCredentialFieldRefs
        operations: {
          findUnique: {
            args: Prisma.TotpCredentialFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TotpCredentialPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.TotpCredentialFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TotpCredentialPayload>
          }
          findFirst: {
            args: Prisma.TotpCredentialFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TotpCredentialPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.TotpCredentialFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TotpCredentialPayload>
          }
          findMany: {
            args: Prisma.TotpCredentialFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TotpCredentialPayload>[]
          }
          create: {
            args: Prisma.TotpCredentialCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TotpCredentialPayload>
          }
          createMany: {
            args: Prisma.TotpCredentialCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.TotpCredentialCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TotpCredentialPayload>[]
          }
          delete: {
            args: Prisma.TotpCredentialDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TotpCredentialPayload>
          }
          update: {
            args: Prisma.TotpCredentialUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TotpCredentialPayload>
          }
          deleteMany: {
            args: Prisma.TotpCredentialDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.TotpCredentialUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.TotpCredentialUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TotpCredentialPayload>[]
          }
          upsert: {
            args: Prisma.TotpCredentialUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$TotpCredentialPayload>
          }
          aggregate: {
            args: Prisma.TotpCredentialAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateTotpCredential>
          }
          groupBy: {
            args: Prisma.TotpCredentialGroupByArgs<ExtArgs>
            result: $Utils.Optional<TotpCredentialGroupByOutputType>[]
          }
          count: {
            args: Prisma.TotpCredentialCountArgs<ExtArgs>
            result: $Utils.Optional<TotpCredentialCountAggregateOutputType> | number
          }
        }
      }
      PasswordCredential: {
        payload: Prisma.$PasswordCredentialPayload<ExtArgs>
        fields: Prisma.PasswordCredentialFieldRefs
        operations: {
          findUnique: {
            args: Prisma.PasswordCredentialFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasswordCredentialPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.PasswordCredentialFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasswordCredentialPayload>
          }
          findFirst: {
            args: Prisma.PasswordCredentialFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasswordCredentialPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.PasswordCredentialFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasswordCredentialPayload>
          }
          findMany: {
            args: Prisma.PasswordCredentialFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasswordCredentialPayload>[]
          }
          create: {
            args: Prisma.PasswordCredentialCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasswordCredentialPayload>
          }
          createMany: {
            args: Prisma.PasswordCredentialCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.PasswordCredentialCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasswordCredentialPayload>[]
          }
          delete: {
            args: Prisma.PasswordCredentialDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasswordCredentialPayload>
          }
          update: {
            args: Prisma.PasswordCredentialUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasswordCredentialPayload>
          }
          deleteMany: {
            args: Prisma.PasswordCredentialDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.PasswordCredentialUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.PasswordCredentialUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasswordCredentialPayload>[]
          }
          upsert: {
            args: Prisma.PasswordCredentialUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasswordCredentialPayload>
          }
          aggregate: {
            args: Prisma.PasswordCredentialAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregatePasswordCredential>
          }
          groupBy: {
            args: Prisma.PasswordCredentialGroupByArgs<ExtArgs>
            result: $Utils.Optional<PasswordCredentialGroupByOutputType>[]
          }
          count: {
            args: Prisma.PasswordCredentialCountArgs<ExtArgs>
            result: $Utils.Optional<PasswordCredentialCountAggregateOutputType> | number
          }
        }
      }
      Session: {
        payload: Prisma.$SessionPayload<ExtArgs>
        fields: Prisma.SessionFieldRefs
        operations: {
          findUnique: {
            args: Prisma.SessionFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.SessionFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>
          }
          findFirst: {
            args: Prisma.SessionFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.SessionFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>
          }
          findMany: {
            args: Prisma.SessionFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>[]
          }
          create: {
            args: Prisma.SessionCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>
          }
          createMany: {
            args: Prisma.SessionCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.SessionCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>[]
          }
          delete: {
            args: Prisma.SessionDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>
          }
          update: {
            args: Prisma.SessionUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>
          }
          deleteMany: {
            args: Prisma.SessionDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.SessionUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.SessionUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>[]
          }
          upsert: {
            args: Prisma.SessionUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SessionPayload>
          }
          aggregate: {
            args: Prisma.SessionAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateSession>
          }
          groupBy: {
            args: Prisma.SessionGroupByArgs<ExtArgs>
            result: $Utils.Optional<SessionGroupByOutputType>[]
          }
          count: {
            args: Prisma.SessionCountArgs<ExtArgs>
            result: $Utils.Optional<SessionCountAggregateOutputType> | number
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
      OAuthAccount: {
        payload: Prisma.$OAuthAccountPayload<ExtArgs>
        fields: Prisma.OAuthAccountFieldRefs
        operations: {
          findUnique: {
            args: Prisma.OAuthAccountFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OAuthAccountPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.OAuthAccountFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OAuthAccountPayload>
          }
          findFirst: {
            args: Prisma.OAuthAccountFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OAuthAccountPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.OAuthAccountFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OAuthAccountPayload>
          }
          findMany: {
            args: Prisma.OAuthAccountFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OAuthAccountPayload>[]
          }
          create: {
            args: Prisma.OAuthAccountCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OAuthAccountPayload>
          }
          createMany: {
            args: Prisma.OAuthAccountCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.OAuthAccountCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OAuthAccountPayload>[]
          }
          delete: {
            args: Prisma.OAuthAccountDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OAuthAccountPayload>
          }
          update: {
            args: Prisma.OAuthAccountUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OAuthAccountPayload>
          }
          deleteMany: {
            args: Prisma.OAuthAccountDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.OAuthAccountUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.OAuthAccountUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OAuthAccountPayload>[]
          }
          upsert: {
            args: Prisma.OAuthAccountUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$OAuthAccountPayload>
          }
          aggregate: {
            args: Prisma.OAuthAccountAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateOAuthAccount>
          }
          groupBy: {
            args: Prisma.OAuthAccountGroupByArgs<ExtArgs>
            result: $Utils.Optional<OAuthAccountGroupByOutputType>[]
          }
          count: {
            args: Prisma.OAuthAccountCountArgs<ExtArgs>
            result: $Utils.Optional<OAuthAccountCountAggregateOutputType> | number
          }
        }
      }
      PasskeyCredential: {
        payload: Prisma.$PasskeyCredentialPayload<ExtArgs>
        fields: Prisma.PasskeyCredentialFieldRefs
        operations: {
          findUnique: {
            args: Prisma.PasskeyCredentialFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyCredentialPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.PasskeyCredentialFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyCredentialPayload>
          }
          findFirst: {
            args: Prisma.PasskeyCredentialFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyCredentialPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.PasskeyCredentialFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyCredentialPayload>
          }
          findMany: {
            args: Prisma.PasskeyCredentialFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyCredentialPayload>[]
          }
          create: {
            args: Prisma.PasskeyCredentialCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyCredentialPayload>
          }
          createMany: {
            args: Prisma.PasskeyCredentialCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.PasskeyCredentialCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyCredentialPayload>[]
          }
          delete: {
            args: Prisma.PasskeyCredentialDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyCredentialPayload>
          }
          update: {
            args: Prisma.PasskeyCredentialUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyCredentialPayload>
          }
          deleteMany: {
            args: Prisma.PasskeyCredentialDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.PasskeyCredentialUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.PasskeyCredentialUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyCredentialPayload>[]
          }
          upsert: {
            args: Prisma.PasskeyCredentialUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyCredentialPayload>
          }
          aggregate: {
            args: Prisma.PasskeyCredentialAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregatePasskeyCredential>
          }
          groupBy: {
            args: Prisma.PasskeyCredentialGroupByArgs<ExtArgs>
            result: $Utils.Optional<PasskeyCredentialGroupByOutputType>[]
          }
          count: {
            args: Prisma.PasskeyCredentialCountArgs<ExtArgs>
            result: $Utils.Optional<PasskeyCredentialCountAggregateOutputType> | number
          }
        }
      }
      PasskeyChallenge: {
        payload: Prisma.$PasskeyChallengePayload<ExtArgs>
        fields: Prisma.PasskeyChallengeFieldRefs
        operations: {
          findUnique: {
            args: Prisma.PasskeyChallengeFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyChallengePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.PasskeyChallengeFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyChallengePayload>
          }
          findFirst: {
            args: Prisma.PasskeyChallengeFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyChallengePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.PasskeyChallengeFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyChallengePayload>
          }
          findMany: {
            args: Prisma.PasskeyChallengeFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyChallengePayload>[]
          }
          create: {
            args: Prisma.PasskeyChallengeCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyChallengePayload>
          }
          createMany: {
            args: Prisma.PasskeyChallengeCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.PasskeyChallengeCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyChallengePayload>[]
          }
          delete: {
            args: Prisma.PasskeyChallengeDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyChallengePayload>
          }
          update: {
            args: Prisma.PasskeyChallengeUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyChallengePayload>
          }
          deleteMany: {
            args: Prisma.PasskeyChallengeDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.PasskeyChallengeUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.PasskeyChallengeUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyChallengePayload>[]
          }
          upsert: {
            args: Prisma.PasskeyChallengeUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PasskeyChallengePayload>
          }
          aggregate: {
            args: Prisma.PasskeyChallengeAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregatePasskeyChallenge>
          }
          groupBy: {
            args: Prisma.PasskeyChallengeGroupByArgs<ExtArgs>
            result: $Utils.Optional<PasskeyChallengeGroupByOutputType>[]
          }
          count: {
            args: Prisma.PasskeyChallengeCountArgs<ExtArgs>
            result: $Utils.Optional<PasskeyChallengeCountAggregateOutputType> | number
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
    user?: UserOmit
    usernameChange?: UsernameChangeOmit
    emailOtp?: EmailOtpOmit
    totpCredential?: TotpCredentialOmit
    passwordCredential?: PasswordCredentialOmit
    session?: SessionOmit
    outboxEvent?: OutboxEventOmit
    oAuthAccount?: OAuthAccountOmit
    passkeyCredential?: PasskeyCredentialOmit
    passkeyChallenge?: PasskeyChallengeOmit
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
   * Count Type UserCountOutputType
   */

  export type UserCountOutputType = {
    sessions: number
    oauthAccounts: number
    passkeyCredentials: number
    passkeyChallenges: number
    emailOtps: number
    usernameChanges: number
  }

  export type UserCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    sessions?: boolean | UserCountOutputTypeCountSessionsArgs
    oauthAccounts?: boolean | UserCountOutputTypeCountOauthAccountsArgs
    passkeyCredentials?: boolean | UserCountOutputTypeCountPasskeyCredentialsArgs
    passkeyChallenges?: boolean | UserCountOutputTypeCountPasskeyChallengesArgs
    emailOtps?: boolean | UserCountOutputTypeCountEmailOtpsArgs
    usernameChanges?: boolean | UserCountOutputTypeCountUsernameChangesArgs
  }

  // Custom InputTypes
  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UserCountOutputType
     */
    select?: UserCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountSessionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: SessionWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountOauthAccountsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: OAuthAccountWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountPasskeyCredentialsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PasskeyCredentialWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountPasskeyChallengesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PasskeyChallengeWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountEmailOtpsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: EmailOtpWhereInput
  }

  /**
   * UserCountOutputType without action
   */
  export type UserCountOutputTypeCountUsernameChangesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: UsernameChangeWhereInput
  }


  /**
   * Models
   */

  /**
   * Model User
   */

  export type AggregateUser = {
    _count: UserCountAggregateOutputType | null
    _avg: UserAvgAggregateOutputType | null
    _sum: UserSumAggregateOutputType | null
    _min: UserMinAggregateOutputType | null
    _max: UserMaxAggregateOutputType | null
  }

  export type UserAvgAggregateOutputType = {
    lat: number | null
    lng: number | null
  }

  export type UserSumAggregateOutputType = {
    lat: number | null
    lng: number | null
  }

  export type UserMinAggregateOutputType = {
    id: string | null
    username: string | null
    accountType: $Enums.AccountType | null
    name: string | null
    email: string | null
    emailVerified: boolean | null
    dob: Date | null
    birthDate: Date | null
    passwordHash: string | null
    googleId: string | null
    expiresAt: Date | null
    lat: number | null
    lng: number | null
    locationUpdatedAt: Date | null
    showNearby: boolean | null
    showActivityStatus: boolean | null
    lastActiveAt: Date | null
    status: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type UserMaxAggregateOutputType = {
    id: string | null
    username: string | null
    accountType: $Enums.AccountType | null
    name: string | null
    email: string | null
    emailVerified: boolean | null
    dob: Date | null
    birthDate: Date | null
    passwordHash: string | null
    googleId: string | null
    expiresAt: Date | null
    lat: number | null
    lng: number | null
    locationUpdatedAt: Date | null
    showNearby: boolean | null
    showActivityStatus: boolean | null
    lastActiveAt: Date | null
    status: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type UserCountAggregateOutputType = {
    id: number
    username: number
    accountType: number
    name: number
    email: number
    emailVerified: number
    dob: number
    birthDate: number
    passwordHash: number
    googleId: number
    expiresAt: number
    lat: number
    lng: number
    locationUpdatedAt: number
    showNearby: number
    showActivityStatus: number
    lastActiveAt: number
    status: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type UserAvgAggregateInputType = {
    lat?: true
    lng?: true
  }

  export type UserSumAggregateInputType = {
    lat?: true
    lng?: true
  }

  export type UserMinAggregateInputType = {
    id?: true
    username?: true
    accountType?: true
    name?: true
    email?: true
    emailVerified?: true
    dob?: true
    birthDate?: true
    passwordHash?: true
    googleId?: true
    expiresAt?: true
    lat?: true
    lng?: true
    locationUpdatedAt?: true
    showNearby?: true
    showActivityStatus?: true
    lastActiveAt?: true
    status?: true
    createdAt?: true
    updatedAt?: true
  }

  export type UserMaxAggregateInputType = {
    id?: true
    username?: true
    accountType?: true
    name?: true
    email?: true
    emailVerified?: true
    dob?: true
    birthDate?: true
    passwordHash?: true
    googleId?: true
    expiresAt?: true
    lat?: true
    lng?: true
    locationUpdatedAt?: true
    showNearby?: true
    showActivityStatus?: true
    lastActiveAt?: true
    status?: true
    createdAt?: true
    updatedAt?: true
  }

  export type UserCountAggregateInputType = {
    id?: true
    username?: true
    accountType?: true
    name?: true
    email?: true
    emailVerified?: true
    dob?: true
    birthDate?: true
    passwordHash?: true
    googleId?: true
    expiresAt?: true
    lat?: true
    lng?: true
    locationUpdatedAt?: true
    showNearby?: true
    showActivityStatus?: true
    lastActiveAt?: true
    status?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type UserAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which User to aggregate.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Users
    **/
    _count?: true | UserCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: UserAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: UserSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: UserMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: UserMaxAggregateInputType
  }

  export type GetUserAggregateType<T extends UserAggregateArgs> = {
        [P in keyof T & keyof AggregateUser]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateUser[P]>
      : GetScalarType<T[P], AggregateUser[P]>
  }




  export type UserGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: UserWhereInput
    orderBy?: UserOrderByWithAggregationInput | UserOrderByWithAggregationInput[]
    by: UserScalarFieldEnum[] | UserScalarFieldEnum
    having?: UserScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: UserCountAggregateInputType | true
    _avg?: UserAvgAggregateInputType
    _sum?: UserSumAggregateInputType
    _min?: UserMinAggregateInputType
    _max?: UserMaxAggregateInputType
  }

  export type UserGroupByOutputType = {
    id: string
    username: string
    accountType: $Enums.AccountType
    name: string | null
    email: string | null
    emailVerified: boolean
    dob: Date | null
    birthDate: Date | null
    passwordHash: string | null
    googleId: string | null
    expiresAt: Date | null
    lat: number | null
    lng: number | null
    locationUpdatedAt: Date | null
    showNearby: boolean
    showActivityStatus: boolean
    lastActiveAt: Date | null
    status: string
    createdAt: Date
    updatedAt: Date
    _count: UserCountAggregateOutputType | null
    _avg: UserAvgAggregateOutputType | null
    _sum: UserSumAggregateOutputType | null
    _min: UserMinAggregateOutputType | null
    _max: UserMaxAggregateOutputType | null
  }

  type GetUserGroupByPayload<T extends UserGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<UserGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof UserGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], UserGroupByOutputType[P]>
            : GetScalarType<T[P], UserGroupByOutputType[P]>
        }
      >
    >


  export type UserSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    username?: boolean
    accountType?: boolean
    name?: boolean
    email?: boolean
    emailVerified?: boolean
    dob?: boolean
    birthDate?: boolean
    passwordHash?: boolean
    googleId?: boolean
    expiresAt?: boolean
    lat?: boolean
    lng?: boolean
    locationUpdatedAt?: boolean
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: boolean
    status?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    passwordCredential?: boolean | User$passwordCredentialArgs<ExtArgs>
    sessions?: boolean | User$sessionsArgs<ExtArgs>
    totpCredential?: boolean | User$totpCredentialArgs<ExtArgs>
    oauthAccounts?: boolean | User$oauthAccountsArgs<ExtArgs>
    passkeyCredentials?: boolean | User$passkeyCredentialsArgs<ExtArgs>
    passkeyChallenges?: boolean | User$passkeyChallengesArgs<ExtArgs>
    emailOtps?: boolean | User$emailOtpsArgs<ExtArgs>
    usernameChanges?: boolean | User$usernameChangesArgs<ExtArgs>
    _count?: boolean | UserCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["user"]>

  export type UserSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    username?: boolean
    accountType?: boolean
    name?: boolean
    email?: boolean
    emailVerified?: boolean
    dob?: boolean
    birthDate?: boolean
    passwordHash?: boolean
    googleId?: boolean
    expiresAt?: boolean
    lat?: boolean
    lng?: boolean
    locationUpdatedAt?: boolean
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: boolean
    status?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["user"]>

  export type UserSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    username?: boolean
    accountType?: boolean
    name?: boolean
    email?: boolean
    emailVerified?: boolean
    dob?: boolean
    birthDate?: boolean
    passwordHash?: boolean
    googleId?: boolean
    expiresAt?: boolean
    lat?: boolean
    lng?: boolean
    locationUpdatedAt?: boolean
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: boolean
    status?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["user"]>

  export type UserSelectScalar = {
    id?: boolean
    username?: boolean
    accountType?: boolean
    name?: boolean
    email?: boolean
    emailVerified?: boolean
    dob?: boolean
    birthDate?: boolean
    passwordHash?: boolean
    googleId?: boolean
    expiresAt?: boolean
    lat?: boolean
    lng?: boolean
    locationUpdatedAt?: boolean
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: boolean
    status?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type UserOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "username" | "accountType" | "name" | "email" | "emailVerified" | "dob" | "birthDate" | "passwordHash" | "googleId" | "expiresAt" | "lat" | "lng" | "locationUpdatedAt" | "showNearby" | "showActivityStatus" | "lastActiveAt" | "status" | "createdAt" | "updatedAt", ExtArgs["result"]["user"]>
  export type UserInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    passwordCredential?: boolean | User$passwordCredentialArgs<ExtArgs>
    sessions?: boolean | User$sessionsArgs<ExtArgs>
    totpCredential?: boolean | User$totpCredentialArgs<ExtArgs>
    oauthAccounts?: boolean | User$oauthAccountsArgs<ExtArgs>
    passkeyCredentials?: boolean | User$passkeyCredentialsArgs<ExtArgs>
    passkeyChallenges?: boolean | User$passkeyChallengesArgs<ExtArgs>
    emailOtps?: boolean | User$emailOtpsArgs<ExtArgs>
    usernameChanges?: boolean | User$usernameChangesArgs<ExtArgs>
    _count?: boolean | UserCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type UserIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type UserIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $UserPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "User"
    objects: {
      passwordCredential: Prisma.$PasswordCredentialPayload<ExtArgs> | null
      sessions: Prisma.$SessionPayload<ExtArgs>[]
      totpCredential: Prisma.$TotpCredentialPayload<ExtArgs> | null
      oauthAccounts: Prisma.$OAuthAccountPayload<ExtArgs>[]
      passkeyCredentials: Prisma.$PasskeyCredentialPayload<ExtArgs>[]
      passkeyChallenges: Prisma.$PasskeyChallengePayload<ExtArgs>[]
      emailOtps: Prisma.$EmailOtpPayload<ExtArgs>[]
      usernameChanges: Prisma.$UsernameChangePayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      username: string
      accountType: $Enums.AccountType
      name: string | null
      email: string | null
      emailVerified: boolean
      dob: Date | null
      birthDate: Date | null
      passwordHash: string | null
      googleId: string | null
      expiresAt: Date | null
      lat: number | null
      lng: number | null
      locationUpdatedAt: Date | null
      showNearby: boolean
      showActivityStatus: boolean
      lastActiveAt: Date | null
      status: string
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["user"]>
    composites: {}
  }

  type UserGetPayload<S extends boolean | null | undefined | UserDefaultArgs> = $Result.GetResult<Prisma.$UserPayload, S>

  type UserCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<UserFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: UserCountAggregateInputType | true
    }

  export interface UserDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['User'], meta: { name: 'User' } }
    /**
     * Find zero or one User that matches the filter.
     * @param {UserFindUniqueArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends UserFindUniqueArgs>(args: SelectSubset<T, UserFindUniqueArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one User that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {UserFindUniqueOrThrowArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends UserFindUniqueOrThrowArgs>(args: SelectSubset<T, UserFindUniqueOrThrowArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first User that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindFirstArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends UserFindFirstArgs>(args?: SelectSubset<T, UserFindFirstArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first User that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindFirstOrThrowArgs} args - Arguments to find a User
     * @example
     * // Get one User
     * const user = await prisma.user.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends UserFindFirstOrThrowArgs>(args?: SelectSubset<T, UserFindFirstOrThrowArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Users that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Users
     * const users = await prisma.user.findMany()
     * 
     * // Get first 10 Users
     * const users = await prisma.user.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const userWithIdOnly = await prisma.user.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends UserFindManyArgs>(args?: SelectSubset<T, UserFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a User.
     * @param {UserCreateArgs} args - Arguments to create a User.
     * @example
     * // Create one User
     * const User = await prisma.user.create({
     *   data: {
     *     // ... data to create a User
     *   }
     * })
     * 
     */
    create<T extends UserCreateArgs>(args: SelectSubset<T, UserCreateArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Users.
     * @param {UserCreateManyArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const user = await prisma.user.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends UserCreateManyArgs>(args?: SelectSubset<T, UserCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Users and returns the data saved in the database.
     * @param {UserCreateManyAndReturnArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const user = await prisma.user.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Users and only return the `id`
     * const userWithIdOnly = await prisma.user.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends UserCreateManyAndReturnArgs>(args?: SelectSubset<T, UserCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a User.
     * @param {UserDeleteArgs} args - Arguments to delete one User.
     * @example
     * // Delete one User
     * const User = await prisma.user.delete({
     *   where: {
     *     // ... filter to delete one User
     *   }
     * })
     * 
     */
    delete<T extends UserDeleteArgs>(args: SelectSubset<T, UserDeleteArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one User.
     * @param {UserUpdateArgs} args - Arguments to update one User.
     * @example
     * // Update one User
     * const user = await prisma.user.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends UserUpdateArgs>(args: SelectSubset<T, UserUpdateArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Users.
     * @param {UserDeleteManyArgs} args - Arguments to filter Users to delete.
     * @example
     * // Delete a few Users
     * const { count } = await prisma.user.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends UserDeleteManyArgs>(args?: SelectSubset<T, UserDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Users
     * const user = await prisma.user.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends UserUpdateManyArgs>(args: SelectSubset<T, UserUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Users and returns the data updated in the database.
     * @param {UserUpdateManyAndReturnArgs} args - Arguments to update many Users.
     * @example
     * // Update many Users
     * const user = await prisma.user.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Users and only return the `id`
     * const userWithIdOnly = await prisma.user.updateManyAndReturn({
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
    updateManyAndReturn<T extends UserUpdateManyAndReturnArgs>(args: SelectSubset<T, UserUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one User.
     * @param {UserUpsertArgs} args - Arguments to update or create a User.
     * @example
     * // Update or create a User
     * const user = await prisma.user.upsert({
     *   create: {
     *     // ... data to create a User
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the User we want to update
     *   }
     * })
     */
    upsert<T extends UserUpsertArgs>(args: SelectSubset<T, UserUpsertArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserCountArgs} args - Arguments to filter Users to count.
     * @example
     * // Count the number of Users
     * const count = await prisma.user.count({
     *   where: {
     *     // ... the filter for the Users we want to count
     *   }
     * })
    **/
    count<T extends UserCountArgs>(
      args?: Subset<T, UserCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], UserCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a User.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends UserAggregateArgs>(args: Subset<T, UserAggregateArgs>): Prisma.PrismaPromise<GetUserAggregateType<T>>

    /**
     * Group by User.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UserGroupByArgs} args - Group by arguments.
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
      T extends UserGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: UserGroupByArgs['orderBy'] }
        : { orderBy?: UserGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, UserGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetUserGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the User model
   */
  readonly fields: UserFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for User.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__UserClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    passwordCredential<T extends User$passwordCredentialArgs<ExtArgs> = {}>(args?: Subset<T, User$passwordCredentialArgs<ExtArgs>>): Prisma__PasswordCredentialClient<$Result.GetResult<Prisma.$PasswordCredentialPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    sessions<T extends User$sessionsArgs<ExtArgs> = {}>(args?: Subset<T, User$sessionsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    totpCredential<T extends User$totpCredentialArgs<ExtArgs> = {}>(args?: Subset<T, User$totpCredentialArgs<ExtArgs>>): Prisma__TotpCredentialClient<$Result.GetResult<Prisma.$TotpCredentialPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    oauthAccounts<T extends User$oauthAccountsArgs<ExtArgs> = {}>(args?: Subset<T, User$oauthAccountsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OAuthAccountPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    passkeyCredentials<T extends User$passkeyCredentialsArgs<ExtArgs> = {}>(args?: Subset<T, User$passkeyCredentialsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PasskeyCredentialPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    passkeyChallenges<T extends User$passkeyChallengesArgs<ExtArgs> = {}>(args?: Subset<T, User$passkeyChallengesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PasskeyChallengePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    emailOtps<T extends User$emailOtpsArgs<ExtArgs> = {}>(args?: Subset<T, User$emailOtpsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    usernameChanges<T extends User$usernameChangesArgs<ExtArgs> = {}>(args?: Subset<T, User$usernameChangesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UsernameChangePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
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
   * Fields of the User model
   */
  interface UserFieldRefs {
    readonly id: FieldRef<"User", 'String'>
    readonly username: FieldRef<"User", 'String'>
    readonly accountType: FieldRef<"User", 'AccountType'>
    readonly name: FieldRef<"User", 'String'>
    readonly email: FieldRef<"User", 'String'>
    readonly emailVerified: FieldRef<"User", 'Boolean'>
    readonly dob: FieldRef<"User", 'DateTime'>
    readonly birthDate: FieldRef<"User", 'DateTime'>
    readonly passwordHash: FieldRef<"User", 'String'>
    readonly googleId: FieldRef<"User", 'String'>
    readonly expiresAt: FieldRef<"User", 'DateTime'>
    readonly lat: FieldRef<"User", 'Float'>
    readonly lng: FieldRef<"User", 'Float'>
    readonly locationUpdatedAt: FieldRef<"User", 'DateTime'>
    readonly showNearby: FieldRef<"User", 'Boolean'>
    readonly showActivityStatus: FieldRef<"User", 'Boolean'>
    readonly lastActiveAt: FieldRef<"User", 'DateTime'>
    readonly status: FieldRef<"User", 'String'>
    readonly createdAt: FieldRef<"User", 'DateTime'>
    readonly updatedAt: FieldRef<"User", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * User findUnique
   */
  export type UserFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User findUniqueOrThrow
   */
  export type UserFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User findFirst
   */
  export type UserFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User findFirstOrThrow
   */
  export type UserFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which User to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Users.
     */
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User findMany
   */
  export type UserFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter, which Users to fetch.
     */
    where?: UserWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Users to fetch.
     */
    orderBy?: UserOrderByWithRelationInput | UserOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Users.
     */
    cursor?: UserWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Users.
     */
    skip?: number
    distinct?: UserScalarFieldEnum | UserScalarFieldEnum[]
  }

  /**
   * User create
   */
  export type UserCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The data needed to create a User.
     */
    data: XOR<UserCreateInput, UserUncheckedCreateInput>
  }

  /**
   * User createMany
   */
  export type UserCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Users.
     */
    data: UserCreateManyInput | UserCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * User createManyAndReturn
   */
  export type UserCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * The data used to create many Users.
     */
    data: UserCreateManyInput | UserCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * User update
   */
  export type UserUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The data needed to update a User.
     */
    data: XOR<UserUpdateInput, UserUncheckedUpdateInput>
    /**
     * Choose, which User to update.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User updateMany
   */
  export type UserUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Users.
     */
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyInput>
    /**
     * Filter which Users to update
     */
    where?: UserWhereInput
    /**
     * Limit how many Users to update.
     */
    limit?: number
  }

  /**
   * User updateManyAndReturn
   */
  export type UserUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * The data used to update Users.
     */
    data: XOR<UserUpdateManyMutationInput, UserUncheckedUpdateManyInput>
    /**
     * Filter which Users to update
     */
    where?: UserWhereInput
    /**
     * Limit how many Users to update.
     */
    limit?: number
  }

  /**
   * User upsert
   */
  export type UserUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * The filter to search for the User to update in case it exists.
     */
    where: UserWhereUniqueInput
    /**
     * In case the User found by the `where` argument doesn't exist, create a new User with this data.
     */
    create: XOR<UserCreateInput, UserUncheckedCreateInput>
    /**
     * In case the User was found with the provided `where` argument, update it with this data.
     */
    update: XOR<UserUpdateInput, UserUncheckedUpdateInput>
  }

  /**
   * User delete
   */
  export type UserDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    /**
     * Filter which User to delete.
     */
    where: UserWhereUniqueInput
  }

  /**
   * User deleteMany
   */
  export type UserDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Users to delete
     */
    where?: UserWhereInput
    /**
     * Limit how many Users to delete.
     */
    limit?: number
  }

  /**
   * User.passwordCredential
   */
  export type User$passwordCredentialArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasswordCredential
     */
    select?: PasswordCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasswordCredential
     */
    omit?: PasswordCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasswordCredentialInclude<ExtArgs> | null
    where?: PasswordCredentialWhereInput
  }

  /**
   * User.sessions
   */
  export type User$sessionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SessionInclude<ExtArgs> | null
    where?: SessionWhereInput
    orderBy?: SessionOrderByWithRelationInput | SessionOrderByWithRelationInput[]
    cursor?: SessionWhereUniqueInput
    take?: number
    skip?: number
    distinct?: SessionScalarFieldEnum | SessionScalarFieldEnum[]
  }

  /**
   * User.totpCredential
   */
  export type User$totpCredentialArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TotpCredential
     */
    select?: TotpCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TotpCredential
     */
    omit?: TotpCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: TotpCredentialInclude<ExtArgs> | null
    where?: TotpCredentialWhereInput
  }

  /**
   * User.oauthAccounts
   */
  export type User$oauthAccountsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OAuthAccount
     */
    select?: OAuthAccountSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OAuthAccount
     */
    omit?: OAuthAccountOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OAuthAccountInclude<ExtArgs> | null
    where?: OAuthAccountWhereInput
    orderBy?: OAuthAccountOrderByWithRelationInput | OAuthAccountOrderByWithRelationInput[]
    cursor?: OAuthAccountWhereUniqueInput
    take?: number
    skip?: number
    distinct?: OAuthAccountScalarFieldEnum | OAuthAccountScalarFieldEnum[]
  }

  /**
   * User.passkeyCredentials
   */
  export type User$passkeyCredentialsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyCredential
     */
    select?: PasskeyCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyCredential
     */
    omit?: PasskeyCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyCredentialInclude<ExtArgs> | null
    where?: PasskeyCredentialWhereInput
    orderBy?: PasskeyCredentialOrderByWithRelationInput | PasskeyCredentialOrderByWithRelationInput[]
    cursor?: PasskeyCredentialWhereUniqueInput
    take?: number
    skip?: number
    distinct?: PasskeyCredentialScalarFieldEnum | PasskeyCredentialScalarFieldEnum[]
  }

  /**
   * User.passkeyChallenges
   */
  export type User$passkeyChallengesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyChallenge
     */
    select?: PasskeyChallengeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyChallenge
     */
    omit?: PasskeyChallengeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyChallengeInclude<ExtArgs> | null
    where?: PasskeyChallengeWhereInput
    orderBy?: PasskeyChallengeOrderByWithRelationInput | PasskeyChallengeOrderByWithRelationInput[]
    cursor?: PasskeyChallengeWhereUniqueInput
    take?: number
    skip?: number
    distinct?: PasskeyChallengeScalarFieldEnum | PasskeyChallengeScalarFieldEnum[]
  }

  /**
   * User.emailOtps
   */
  export type User$emailOtpsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailOtpInclude<ExtArgs> | null
    where?: EmailOtpWhereInput
    orderBy?: EmailOtpOrderByWithRelationInput | EmailOtpOrderByWithRelationInput[]
    cursor?: EmailOtpWhereUniqueInput
    take?: number
    skip?: number
    distinct?: EmailOtpScalarFieldEnum | EmailOtpScalarFieldEnum[]
  }

  /**
   * User.usernameChanges
   */
  export type User$usernameChangesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UsernameChange
     */
    select?: UsernameChangeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UsernameChange
     */
    omit?: UsernameChangeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UsernameChangeInclude<ExtArgs> | null
    where?: UsernameChangeWhereInput
    orderBy?: UsernameChangeOrderByWithRelationInput | UsernameChangeOrderByWithRelationInput[]
    cursor?: UsernameChangeWhereUniqueInput
    take?: number
    skip?: number
    distinct?: UsernameChangeScalarFieldEnum | UsernameChangeScalarFieldEnum[]
  }

  /**
   * User without action
   */
  export type UserDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
  }


  /**
   * Model UsernameChange
   */

  export type AggregateUsernameChange = {
    _count: UsernameChangeCountAggregateOutputType | null
    _min: UsernameChangeMinAggregateOutputType | null
    _max: UsernameChangeMaxAggregateOutputType | null
  }

  export type UsernameChangeMinAggregateOutputType = {
    id: string | null
    userId: string | null
    previousUsername: string | null
    newUsername: string | null
    changedAt: Date | null
  }

  export type UsernameChangeMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    previousUsername: string | null
    newUsername: string | null
    changedAt: Date | null
  }

  export type UsernameChangeCountAggregateOutputType = {
    id: number
    userId: number
    previousUsername: number
    newUsername: number
    changedAt: number
    _all: number
  }


  export type UsernameChangeMinAggregateInputType = {
    id?: true
    userId?: true
    previousUsername?: true
    newUsername?: true
    changedAt?: true
  }

  export type UsernameChangeMaxAggregateInputType = {
    id?: true
    userId?: true
    previousUsername?: true
    newUsername?: true
    changedAt?: true
  }

  export type UsernameChangeCountAggregateInputType = {
    id?: true
    userId?: true
    previousUsername?: true
    newUsername?: true
    changedAt?: true
    _all?: true
  }

  export type UsernameChangeAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which UsernameChange to aggregate.
     */
    where?: UsernameChangeWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of UsernameChanges to fetch.
     */
    orderBy?: UsernameChangeOrderByWithRelationInput | UsernameChangeOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: UsernameChangeWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` UsernameChanges from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` UsernameChanges.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned UsernameChanges
    **/
    _count?: true | UsernameChangeCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: UsernameChangeMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: UsernameChangeMaxAggregateInputType
  }

  export type GetUsernameChangeAggregateType<T extends UsernameChangeAggregateArgs> = {
        [P in keyof T & keyof AggregateUsernameChange]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateUsernameChange[P]>
      : GetScalarType<T[P], AggregateUsernameChange[P]>
  }




  export type UsernameChangeGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: UsernameChangeWhereInput
    orderBy?: UsernameChangeOrderByWithAggregationInput | UsernameChangeOrderByWithAggregationInput[]
    by: UsernameChangeScalarFieldEnum[] | UsernameChangeScalarFieldEnum
    having?: UsernameChangeScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: UsernameChangeCountAggregateInputType | true
    _min?: UsernameChangeMinAggregateInputType
    _max?: UsernameChangeMaxAggregateInputType
  }

  export type UsernameChangeGroupByOutputType = {
    id: string
    userId: string
    previousUsername: string
    newUsername: string
    changedAt: Date
    _count: UsernameChangeCountAggregateOutputType | null
    _min: UsernameChangeMinAggregateOutputType | null
    _max: UsernameChangeMaxAggregateOutputType | null
  }

  type GetUsernameChangeGroupByPayload<T extends UsernameChangeGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<UsernameChangeGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof UsernameChangeGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], UsernameChangeGroupByOutputType[P]>
            : GetScalarType<T[P], UsernameChangeGroupByOutputType[P]>
        }
      >
    >


  export type UsernameChangeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    previousUsername?: boolean
    newUsername?: boolean
    changedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["usernameChange"]>

  export type UsernameChangeSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    previousUsername?: boolean
    newUsername?: boolean
    changedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["usernameChange"]>

  export type UsernameChangeSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    previousUsername?: boolean
    newUsername?: boolean
    changedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["usernameChange"]>

  export type UsernameChangeSelectScalar = {
    id?: boolean
    userId?: boolean
    previousUsername?: boolean
    newUsername?: boolean
    changedAt?: boolean
  }

  export type UsernameChangeOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "previousUsername" | "newUsername" | "changedAt", ExtArgs["result"]["usernameChange"]>
  export type UsernameChangeInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type UsernameChangeIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type UsernameChangeIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $UsernameChangePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "UsernameChange"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      previousUsername: string
      newUsername: string
      changedAt: Date
    }, ExtArgs["result"]["usernameChange"]>
    composites: {}
  }

  type UsernameChangeGetPayload<S extends boolean | null | undefined | UsernameChangeDefaultArgs> = $Result.GetResult<Prisma.$UsernameChangePayload, S>

  type UsernameChangeCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<UsernameChangeFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: UsernameChangeCountAggregateInputType | true
    }

  export interface UsernameChangeDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['UsernameChange'], meta: { name: 'UsernameChange' } }
    /**
     * Find zero or one UsernameChange that matches the filter.
     * @param {UsernameChangeFindUniqueArgs} args - Arguments to find a UsernameChange
     * @example
     * // Get one UsernameChange
     * const usernameChange = await prisma.usernameChange.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends UsernameChangeFindUniqueArgs>(args: SelectSubset<T, UsernameChangeFindUniqueArgs<ExtArgs>>): Prisma__UsernameChangeClient<$Result.GetResult<Prisma.$UsernameChangePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one UsernameChange that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {UsernameChangeFindUniqueOrThrowArgs} args - Arguments to find a UsernameChange
     * @example
     * // Get one UsernameChange
     * const usernameChange = await prisma.usernameChange.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends UsernameChangeFindUniqueOrThrowArgs>(args: SelectSubset<T, UsernameChangeFindUniqueOrThrowArgs<ExtArgs>>): Prisma__UsernameChangeClient<$Result.GetResult<Prisma.$UsernameChangePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first UsernameChange that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UsernameChangeFindFirstArgs} args - Arguments to find a UsernameChange
     * @example
     * // Get one UsernameChange
     * const usernameChange = await prisma.usernameChange.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends UsernameChangeFindFirstArgs>(args?: SelectSubset<T, UsernameChangeFindFirstArgs<ExtArgs>>): Prisma__UsernameChangeClient<$Result.GetResult<Prisma.$UsernameChangePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first UsernameChange that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UsernameChangeFindFirstOrThrowArgs} args - Arguments to find a UsernameChange
     * @example
     * // Get one UsernameChange
     * const usernameChange = await prisma.usernameChange.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends UsernameChangeFindFirstOrThrowArgs>(args?: SelectSubset<T, UsernameChangeFindFirstOrThrowArgs<ExtArgs>>): Prisma__UsernameChangeClient<$Result.GetResult<Prisma.$UsernameChangePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more UsernameChanges that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UsernameChangeFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all UsernameChanges
     * const usernameChanges = await prisma.usernameChange.findMany()
     * 
     * // Get first 10 UsernameChanges
     * const usernameChanges = await prisma.usernameChange.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const usernameChangeWithIdOnly = await prisma.usernameChange.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends UsernameChangeFindManyArgs>(args?: SelectSubset<T, UsernameChangeFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UsernameChangePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a UsernameChange.
     * @param {UsernameChangeCreateArgs} args - Arguments to create a UsernameChange.
     * @example
     * // Create one UsernameChange
     * const UsernameChange = await prisma.usernameChange.create({
     *   data: {
     *     // ... data to create a UsernameChange
     *   }
     * })
     * 
     */
    create<T extends UsernameChangeCreateArgs>(args: SelectSubset<T, UsernameChangeCreateArgs<ExtArgs>>): Prisma__UsernameChangeClient<$Result.GetResult<Prisma.$UsernameChangePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many UsernameChanges.
     * @param {UsernameChangeCreateManyArgs} args - Arguments to create many UsernameChanges.
     * @example
     * // Create many UsernameChanges
     * const usernameChange = await prisma.usernameChange.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends UsernameChangeCreateManyArgs>(args?: SelectSubset<T, UsernameChangeCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many UsernameChanges and returns the data saved in the database.
     * @param {UsernameChangeCreateManyAndReturnArgs} args - Arguments to create many UsernameChanges.
     * @example
     * // Create many UsernameChanges
     * const usernameChange = await prisma.usernameChange.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many UsernameChanges and only return the `id`
     * const usernameChangeWithIdOnly = await prisma.usernameChange.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends UsernameChangeCreateManyAndReturnArgs>(args?: SelectSubset<T, UsernameChangeCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UsernameChangePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a UsernameChange.
     * @param {UsernameChangeDeleteArgs} args - Arguments to delete one UsernameChange.
     * @example
     * // Delete one UsernameChange
     * const UsernameChange = await prisma.usernameChange.delete({
     *   where: {
     *     // ... filter to delete one UsernameChange
     *   }
     * })
     * 
     */
    delete<T extends UsernameChangeDeleteArgs>(args: SelectSubset<T, UsernameChangeDeleteArgs<ExtArgs>>): Prisma__UsernameChangeClient<$Result.GetResult<Prisma.$UsernameChangePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one UsernameChange.
     * @param {UsernameChangeUpdateArgs} args - Arguments to update one UsernameChange.
     * @example
     * // Update one UsernameChange
     * const usernameChange = await prisma.usernameChange.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends UsernameChangeUpdateArgs>(args: SelectSubset<T, UsernameChangeUpdateArgs<ExtArgs>>): Prisma__UsernameChangeClient<$Result.GetResult<Prisma.$UsernameChangePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more UsernameChanges.
     * @param {UsernameChangeDeleteManyArgs} args - Arguments to filter UsernameChanges to delete.
     * @example
     * // Delete a few UsernameChanges
     * const { count } = await prisma.usernameChange.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends UsernameChangeDeleteManyArgs>(args?: SelectSubset<T, UsernameChangeDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more UsernameChanges.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UsernameChangeUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many UsernameChanges
     * const usernameChange = await prisma.usernameChange.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends UsernameChangeUpdateManyArgs>(args: SelectSubset<T, UsernameChangeUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more UsernameChanges and returns the data updated in the database.
     * @param {UsernameChangeUpdateManyAndReturnArgs} args - Arguments to update many UsernameChanges.
     * @example
     * // Update many UsernameChanges
     * const usernameChange = await prisma.usernameChange.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more UsernameChanges and only return the `id`
     * const usernameChangeWithIdOnly = await prisma.usernameChange.updateManyAndReturn({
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
    updateManyAndReturn<T extends UsernameChangeUpdateManyAndReturnArgs>(args: SelectSubset<T, UsernameChangeUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$UsernameChangePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one UsernameChange.
     * @param {UsernameChangeUpsertArgs} args - Arguments to update or create a UsernameChange.
     * @example
     * // Update or create a UsernameChange
     * const usernameChange = await prisma.usernameChange.upsert({
     *   create: {
     *     // ... data to create a UsernameChange
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the UsernameChange we want to update
     *   }
     * })
     */
    upsert<T extends UsernameChangeUpsertArgs>(args: SelectSubset<T, UsernameChangeUpsertArgs<ExtArgs>>): Prisma__UsernameChangeClient<$Result.GetResult<Prisma.$UsernameChangePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of UsernameChanges.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UsernameChangeCountArgs} args - Arguments to filter UsernameChanges to count.
     * @example
     * // Count the number of UsernameChanges
     * const count = await prisma.usernameChange.count({
     *   where: {
     *     // ... the filter for the UsernameChanges we want to count
     *   }
     * })
    **/
    count<T extends UsernameChangeCountArgs>(
      args?: Subset<T, UsernameChangeCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], UsernameChangeCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a UsernameChange.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UsernameChangeAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends UsernameChangeAggregateArgs>(args: Subset<T, UsernameChangeAggregateArgs>): Prisma.PrismaPromise<GetUsernameChangeAggregateType<T>>

    /**
     * Group by UsernameChange.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UsernameChangeGroupByArgs} args - Group by arguments.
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
      T extends UsernameChangeGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: UsernameChangeGroupByArgs['orderBy'] }
        : { orderBy?: UsernameChangeGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, UsernameChangeGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetUsernameChangeGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the UsernameChange model
   */
  readonly fields: UsernameChangeFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for UsernameChange.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__UsernameChangeClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the UsernameChange model
   */
  interface UsernameChangeFieldRefs {
    readonly id: FieldRef<"UsernameChange", 'String'>
    readonly userId: FieldRef<"UsernameChange", 'String'>
    readonly previousUsername: FieldRef<"UsernameChange", 'String'>
    readonly newUsername: FieldRef<"UsernameChange", 'String'>
    readonly changedAt: FieldRef<"UsernameChange", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * UsernameChange findUnique
   */
  export type UsernameChangeFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UsernameChange
     */
    select?: UsernameChangeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UsernameChange
     */
    omit?: UsernameChangeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UsernameChangeInclude<ExtArgs> | null
    /**
     * Filter, which UsernameChange to fetch.
     */
    where: UsernameChangeWhereUniqueInput
  }

  /**
   * UsernameChange findUniqueOrThrow
   */
  export type UsernameChangeFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UsernameChange
     */
    select?: UsernameChangeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UsernameChange
     */
    omit?: UsernameChangeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UsernameChangeInclude<ExtArgs> | null
    /**
     * Filter, which UsernameChange to fetch.
     */
    where: UsernameChangeWhereUniqueInput
  }

  /**
   * UsernameChange findFirst
   */
  export type UsernameChangeFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UsernameChange
     */
    select?: UsernameChangeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UsernameChange
     */
    omit?: UsernameChangeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UsernameChangeInclude<ExtArgs> | null
    /**
     * Filter, which UsernameChange to fetch.
     */
    where?: UsernameChangeWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of UsernameChanges to fetch.
     */
    orderBy?: UsernameChangeOrderByWithRelationInput | UsernameChangeOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for UsernameChanges.
     */
    cursor?: UsernameChangeWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` UsernameChanges from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` UsernameChanges.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of UsernameChanges.
     */
    distinct?: UsernameChangeScalarFieldEnum | UsernameChangeScalarFieldEnum[]
  }

  /**
   * UsernameChange findFirstOrThrow
   */
  export type UsernameChangeFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UsernameChange
     */
    select?: UsernameChangeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UsernameChange
     */
    omit?: UsernameChangeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UsernameChangeInclude<ExtArgs> | null
    /**
     * Filter, which UsernameChange to fetch.
     */
    where?: UsernameChangeWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of UsernameChanges to fetch.
     */
    orderBy?: UsernameChangeOrderByWithRelationInput | UsernameChangeOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for UsernameChanges.
     */
    cursor?: UsernameChangeWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` UsernameChanges from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` UsernameChanges.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of UsernameChanges.
     */
    distinct?: UsernameChangeScalarFieldEnum | UsernameChangeScalarFieldEnum[]
  }

  /**
   * UsernameChange findMany
   */
  export type UsernameChangeFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UsernameChange
     */
    select?: UsernameChangeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UsernameChange
     */
    omit?: UsernameChangeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UsernameChangeInclude<ExtArgs> | null
    /**
     * Filter, which UsernameChanges to fetch.
     */
    where?: UsernameChangeWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of UsernameChanges to fetch.
     */
    orderBy?: UsernameChangeOrderByWithRelationInput | UsernameChangeOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing UsernameChanges.
     */
    cursor?: UsernameChangeWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` UsernameChanges from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` UsernameChanges.
     */
    skip?: number
    distinct?: UsernameChangeScalarFieldEnum | UsernameChangeScalarFieldEnum[]
  }

  /**
   * UsernameChange create
   */
  export type UsernameChangeCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UsernameChange
     */
    select?: UsernameChangeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UsernameChange
     */
    omit?: UsernameChangeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UsernameChangeInclude<ExtArgs> | null
    /**
     * The data needed to create a UsernameChange.
     */
    data: XOR<UsernameChangeCreateInput, UsernameChangeUncheckedCreateInput>
  }

  /**
   * UsernameChange createMany
   */
  export type UsernameChangeCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many UsernameChanges.
     */
    data: UsernameChangeCreateManyInput | UsernameChangeCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * UsernameChange createManyAndReturn
   */
  export type UsernameChangeCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UsernameChange
     */
    select?: UsernameChangeSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the UsernameChange
     */
    omit?: UsernameChangeOmit<ExtArgs> | null
    /**
     * The data used to create many UsernameChanges.
     */
    data: UsernameChangeCreateManyInput | UsernameChangeCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UsernameChangeIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * UsernameChange update
   */
  export type UsernameChangeUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UsernameChange
     */
    select?: UsernameChangeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UsernameChange
     */
    omit?: UsernameChangeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UsernameChangeInclude<ExtArgs> | null
    /**
     * The data needed to update a UsernameChange.
     */
    data: XOR<UsernameChangeUpdateInput, UsernameChangeUncheckedUpdateInput>
    /**
     * Choose, which UsernameChange to update.
     */
    where: UsernameChangeWhereUniqueInput
  }

  /**
   * UsernameChange updateMany
   */
  export type UsernameChangeUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update UsernameChanges.
     */
    data: XOR<UsernameChangeUpdateManyMutationInput, UsernameChangeUncheckedUpdateManyInput>
    /**
     * Filter which UsernameChanges to update
     */
    where?: UsernameChangeWhereInput
    /**
     * Limit how many UsernameChanges to update.
     */
    limit?: number
  }

  /**
   * UsernameChange updateManyAndReturn
   */
  export type UsernameChangeUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UsernameChange
     */
    select?: UsernameChangeSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the UsernameChange
     */
    omit?: UsernameChangeOmit<ExtArgs> | null
    /**
     * The data used to update UsernameChanges.
     */
    data: XOR<UsernameChangeUpdateManyMutationInput, UsernameChangeUncheckedUpdateManyInput>
    /**
     * Filter which UsernameChanges to update
     */
    where?: UsernameChangeWhereInput
    /**
     * Limit how many UsernameChanges to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UsernameChangeIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * UsernameChange upsert
   */
  export type UsernameChangeUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UsernameChange
     */
    select?: UsernameChangeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UsernameChange
     */
    omit?: UsernameChangeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UsernameChangeInclude<ExtArgs> | null
    /**
     * The filter to search for the UsernameChange to update in case it exists.
     */
    where: UsernameChangeWhereUniqueInput
    /**
     * In case the UsernameChange found by the `where` argument doesn't exist, create a new UsernameChange with this data.
     */
    create: XOR<UsernameChangeCreateInput, UsernameChangeUncheckedCreateInput>
    /**
     * In case the UsernameChange was found with the provided `where` argument, update it with this data.
     */
    update: XOR<UsernameChangeUpdateInput, UsernameChangeUncheckedUpdateInput>
  }

  /**
   * UsernameChange delete
   */
  export type UsernameChangeDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UsernameChange
     */
    select?: UsernameChangeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UsernameChange
     */
    omit?: UsernameChangeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UsernameChangeInclude<ExtArgs> | null
    /**
     * Filter which UsernameChange to delete.
     */
    where: UsernameChangeWhereUniqueInput
  }

  /**
   * UsernameChange deleteMany
   */
  export type UsernameChangeDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which UsernameChanges to delete
     */
    where?: UsernameChangeWhereInput
    /**
     * Limit how many UsernameChanges to delete.
     */
    limit?: number
  }

  /**
   * UsernameChange without action
   */
  export type UsernameChangeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UsernameChange
     */
    select?: UsernameChangeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the UsernameChange
     */
    omit?: UsernameChangeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UsernameChangeInclude<ExtArgs> | null
  }


  /**
   * Model EmailOtp
   */

  export type AggregateEmailOtp = {
    _count: EmailOtpCountAggregateOutputType | null
    _avg: EmailOtpAvgAggregateOutputType | null
    _sum: EmailOtpSumAggregateOutputType | null
    _min: EmailOtpMinAggregateOutputType | null
    _max: EmailOtpMaxAggregateOutputType | null
  }

  export type EmailOtpAvgAggregateOutputType = {
    attempts: number | null
  }

  export type EmailOtpSumAggregateOutputType = {
    attempts: number | null
  }

  export type EmailOtpMinAggregateOutputType = {
    id: string | null
    userId: string | null
    codeHash: string | null
    expiresAt: Date | null
    attempts: number | null
    createdAt: Date | null
  }

  export type EmailOtpMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    codeHash: string | null
    expiresAt: Date | null
    attempts: number | null
    createdAt: Date | null
  }

  export type EmailOtpCountAggregateOutputType = {
    id: number
    userId: number
    codeHash: number
    expiresAt: number
    attempts: number
    createdAt: number
    _all: number
  }


  export type EmailOtpAvgAggregateInputType = {
    attempts?: true
  }

  export type EmailOtpSumAggregateInputType = {
    attempts?: true
  }

  export type EmailOtpMinAggregateInputType = {
    id?: true
    userId?: true
    codeHash?: true
    expiresAt?: true
    attempts?: true
    createdAt?: true
  }

  export type EmailOtpMaxAggregateInputType = {
    id?: true
    userId?: true
    codeHash?: true
    expiresAt?: true
    attempts?: true
    createdAt?: true
  }

  export type EmailOtpCountAggregateInputType = {
    id?: true
    userId?: true
    codeHash?: true
    expiresAt?: true
    attempts?: true
    createdAt?: true
    _all?: true
  }

  export type EmailOtpAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which EmailOtp to aggregate.
     */
    where?: EmailOtpWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailOtps to fetch.
     */
    orderBy?: EmailOtpOrderByWithRelationInput | EmailOtpOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: EmailOtpWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailOtps from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailOtps.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned EmailOtps
    **/
    _count?: true | EmailOtpCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: EmailOtpAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: EmailOtpSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: EmailOtpMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: EmailOtpMaxAggregateInputType
  }

  export type GetEmailOtpAggregateType<T extends EmailOtpAggregateArgs> = {
        [P in keyof T & keyof AggregateEmailOtp]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateEmailOtp[P]>
      : GetScalarType<T[P], AggregateEmailOtp[P]>
  }




  export type EmailOtpGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: EmailOtpWhereInput
    orderBy?: EmailOtpOrderByWithAggregationInput | EmailOtpOrderByWithAggregationInput[]
    by: EmailOtpScalarFieldEnum[] | EmailOtpScalarFieldEnum
    having?: EmailOtpScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: EmailOtpCountAggregateInputType | true
    _avg?: EmailOtpAvgAggregateInputType
    _sum?: EmailOtpSumAggregateInputType
    _min?: EmailOtpMinAggregateInputType
    _max?: EmailOtpMaxAggregateInputType
  }

  export type EmailOtpGroupByOutputType = {
    id: string
    userId: string
    codeHash: string
    expiresAt: Date
    attempts: number
    createdAt: Date
    _count: EmailOtpCountAggregateOutputType | null
    _avg: EmailOtpAvgAggregateOutputType | null
    _sum: EmailOtpSumAggregateOutputType | null
    _min: EmailOtpMinAggregateOutputType | null
    _max: EmailOtpMaxAggregateOutputType | null
  }

  type GetEmailOtpGroupByPayload<T extends EmailOtpGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<EmailOtpGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof EmailOtpGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], EmailOtpGroupByOutputType[P]>
            : GetScalarType<T[P], EmailOtpGroupByOutputType[P]>
        }
      >
    >


  export type EmailOtpSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    codeHash?: boolean
    expiresAt?: boolean
    attempts?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["emailOtp"]>

  export type EmailOtpSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    codeHash?: boolean
    expiresAt?: boolean
    attempts?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["emailOtp"]>

  export type EmailOtpSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    codeHash?: boolean
    expiresAt?: boolean
    attempts?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["emailOtp"]>

  export type EmailOtpSelectScalar = {
    id?: boolean
    userId?: boolean
    codeHash?: boolean
    expiresAt?: boolean
    attempts?: boolean
    createdAt?: boolean
  }

  export type EmailOtpOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "codeHash" | "expiresAt" | "attempts" | "createdAt", ExtArgs["result"]["emailOtp"]>
  export type EmailOtpInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type EmailOtpIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type EmailOtpIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $EmailOtpPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "EmailOtp"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      codeHash: string
      expiresAt: Date
      attempts: number
      createdAt: Date
    }, ExtArgs["result"]["emailOtp"]>
    composites: {}
  }

  type EmailOtpGetPayload<S extends boolean | null | undefined | EmailOtpDefaultArgs> = $Result.GetResult<Prisma.$EmailOtpPayload, S>

  type EmailOtpCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<EmailOtpFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: EmailOtpCountAggregateInputType | true
    }

  export interface EmailOtpDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['EmailOtp'], meta: { name: 'EmailOtp' } }
    /**
     * Find zero or one EmailOtp that matches the filter.
     * @param {EmailOtpFindUniqueArgs} args - Arguments to find a EmailOtp
     * @example
     * // Get one EmailOtp
     * const emailOtp = await prisma.emailOtp.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends EmailOtpFindUniqueArgs>(args: SelectSubset<T, EmailOtpFindUniqueArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one EmailOtp that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {EmailOtpFindUniqueOrThrowArgs} args - Arguments to find a EmailOtp
     * @example
     * // Get one EmailOtp
     * const emailOtp = await prisma.emailOtp.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends EmailOtpFindUniqueOrThrowArgs>(args: SelectSubset<T, EmailOtpFindUniqueOrThrowArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first EmailOtp that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailOtpFindFirstArgs} args - Arguments to find a EmailOtp
     * @example
     * // Get one EmailOtp
     * const emailOtp = await prisma.emailOtp.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends EmailOtpFindFirstArgs>(args?: SelectSubset<T, EmailOtpFindFirstArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first EmailOtp that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailOtpFindFirstOrThrowArgs} args - Arguments to find a EmailOtp
     * @example
     * // Get one EmailOtp
     * const emailOtp = await prisma.emailOtp.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends EmailOtpFindFirstOrThrowArgs>(args?: SelectSubset<T, EmailOtpFindFirstOrThrowArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more EmailOtps that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailOtpFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all EmailOtps
     * const emailOtps = await prisma.emailOtp.findMany()
     * 
     * // Get first 10 EmailOtps
     * const emailOtps = await prisma.emailOtp.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const emailOtpWithIdOnly = await prisma.emailOtp.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends EmailOtpFindManyArgs>(args?: SelectSubset<T, EmailOtpFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a EmailOtp.
     * @param {EmailOtpCreateArgs} args - Arguments to create a EmailOtp.
     * @example
     * // Create one EmailOtp
     * const EmailOtp = await prisma.emailOtp.create({
     *   data: {
     *     // ... data to create a EmailOtp
     *   }
     * })
     * 
     */
    create<T extends EmailOtpCreateArgs>(args: SelectSubset<T, EmailOtpCreateArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many EmailOtps.
     * @param {EmailOtpCreateManyArgs} args - Arguments to create many EmailOtps.
     * @example
     * // Create many EmailOtps
     * const emailOtp = await prisma.emailOtp.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends EmailOtpCreateManyArgs>(args?: SelectSubset<T, EmailOtpCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many EmailOtps and returns the data saved in the database.
     * @param {EmailOtpCreateManyAndReturnArgs} args - Arguments to create many EmailOtps.
     * @example
     * // Create many EmailOtps
     * const emailOtp = await prisma.emailOtp.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many EmailOtps and only return the `id`
     * const emailOtpWithIdOnly = await prisma.emailOtp.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends EmailOtpCreateManyAndReturnArgs>(args?: SelectSubset<T, EmailOtpCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a EmailOtp.
     * @param {EmailOtpDeleteArgs} args - Arguments to delete one EmailOtp.
     * @example
     * // Delete one EmailOtp
     * const EmailOtp = await prisma.emailOtp.delete({
     *   where: {
     *     // ... filter to delete one EmailOtp
     *   }
     * })
     * 
     */
    delete<T extends EmailOtpDeleteArgs>(args: SelectSubset<T, EmailOtpDeleteArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one EmailOtp.
     * @param {EmailOtpUpdateArgs} args - Arguments to update one EmailOtp.
     * @example
     * // Update one EmailOtp
     * const emailOtp = await prisma.emailOtp.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends EmailOtpUpdateArgs>(args: SelectSubset<T, EmailOtpUpdateArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more EmailOtps.
     * @param {EmailOtpDeleteManyArgs} args - Arguments to filter EmailOtps to delete.
     * @example
     * // Delete a few EmailOtps
     * const { count } = await prisma.emailOtp.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends EmailOtpDeleteManyArgs>(args?: SelectSubset<T, EmailOtpDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more EmailOtps.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailOtpUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many EmailOtps
     * const emailOtp = await prisma.emailOtp.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends EmailOtpUpdateManyArgs>(args: SelectSubset<T, EmailOtpUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more EmailOtps and returns the data updated in the database.
     * @param {EmailOtpUpdateManyAndReturnArgs} args - Arguments to update many EmailOtps.
     * @example
     * // Update many EmailOtps
     * const emailOtp = await prisma.emailOtp.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more EmailOtps and only return the `id`
     * const emailOtpWithIdOnly = await prisma.emailOtp.updateManyAndReturn({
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
    updateManyAndReturn<T extends EmailOtpUpdateManyAndReturnArgs>(args: SelectSubset<T, EmailOtpUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one EmailOtp.
     * @param {EmailOtpUpsertArgs} args - Arguments to update or create a EmailOtp.
     * @example
     * // Update or create a EmailOtp
     * const emailOtp = await prisma.emailOtp.upsert({
     *   create: {
     *     // ... data to create a EmailOtp
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the EmailOtp we want to update
     *   }
     * })
     */
    upsert<T extends EmailOtpUpsertArgs>(args: SelectSubset<T, EmailOtpUpsertArgs<ExtArgs>>): Prisma__EmailOtpClient<$Result.GetResult<Prisma.$EmailOtpPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of EmailOtps.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailOtpCountArgs} args - Arguments to filter EmailOtps to count.
     * @example
     * // Count the number of EmailOtps
     * const count = await prisma.emailOtp.count({
     *   where: {
     *     // ... the filter for the EmailOtps we want to count
     *   }
     * })
    **/
    count<T extends EmailOtpCountArgs>(
      args?: Subset<T, EmailOtpCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], EmailOtpCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a EmailOtp.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailOtpAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends EmailOtpAggregateArgs>(args: Subset<T, EmailOtpAggregateArgs>): Prisma.PrismaPromise<GetEmailOtpAggregateType<T>>

    /**
     * Group by EmailOtp.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {EmailOtpGroupByArgs} args - Group by arguments.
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
      T extends EmailOtpGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: EmailOtpGroupByArgs['orderBy'] }
        : { orderBy?: EmailOtpGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, EmailOtpGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetEmailOtpGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the EmailOtp model
   */
  readonly fields: EmailOtpFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for EmailOtp.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__EmailOtpClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the EmailOtp model
   */
  interface EmailOtpFieldRefs {
    readonly id: FieldRef<"EmailOtp", 'String'>
    readonly userId: FieldRef<"EmailOtp", 'String'>
    readonly codeHash: FieldRef<"EmailOtp", 'String'>
    readonly expiresAt: FieldRef<"EmailOtp", 'DateTime'>
    readonly attempts: FieldRef<"EmailOtp", 'Int'>
    readonly createdAt: FieldRef<"EmailOtp", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * EmailOtp findUnique
   */
  export type EmailOtpFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailOtpInclude<ExtArgs> | null
    /**
     * Filter, which EmailOtp to fetch.
     */
    where: EmailOtpWhereUniqueInput
  }

  /**
   * EmailOtp findUniqueOrThrow
   */
  export type EmailOtpFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailOtpInclude<ExtArgs> | null
    /**
     * Filter, which EmailOtp to fetch.
     */
    where: EmailOtpWhereUniqueInput
  }

  /**
   * EmailOtp findFirst
   */
  export type EmailOtpFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailOtpInclude<ExtArgs> | null
    /**
     * Filter, which EmailOtp to fetch.
     */
    where?: EmailOtpWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailOtps to fetch.
     */
    orderBy?: EmailOtpOrderByWithRelationInput | EmailOtpOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for EmailOtps.
     */
    cursor?: EmailOtpWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailOtps from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailOtps.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EmailOtps.
     */
    distinct?: EmailOtpScalarFieldEnum | EmailOtpScalarFieldEnum[]
  }

  /**
   * EmailOtp findFirstOrThrow
   */
  export type EmailOtpFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailOtpInclude<ExtArgs> | null
    /**
     * Filter, which EmailOtp to fetch.
     */
    where?: EmailOtpWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailOtps to fetch.
     */
    orderBy?: EmailOtpOrderByWithRelationInput | EmailOtpOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for EmailOtps.
     */
    cursor?: EmailOtpWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailOtps from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailOtps.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of EmailOtps.
     */
    distinct?: EmailOtpScalarFieldEnum | EmailOtpScalarFieldEnum[]
  }

  /**
   * EmailOtp findMany
   */
  export type EmailOtpFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailOtpInclude<ExtArgs> | null
    /**
     * Filter, which EmailOtps to fetch.
     */
    where?: EmailOtpWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of EmailOtps to fetch.
     */
    orderBy?: EmailOtpOrderByWithRelationInput | EmailOtpOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing EmailOtps.
     */
    cursor?: EmailOtpWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` EmailOtps from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` EmailOtps.
     */
    skip?: number
    distinct?: EmailOtpScalarFieldEnum | EmailOtpScalarFieldEnum[]
  }

  /**
   * EmailOtp create
   */
  export type EmailOtpCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailOtpInclude<ExtArgs> | null
    /**
     * The data needed to create a EmailOtp.
     */
    data: XOR<EmailOtpCreateInput, EmailOtpUncheckedCreateInput>
  }

  /**
   * EmailOtp createMany
   */
  export type EmailOtpCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many EmailOtps.
     */
    data: EmailOtpCreateManyInput | EmailOtpCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * EmailOtp createManyAndReturn
   */
  export type EmailOtpCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * The data used to create many EmailOtps.
     */
    data: EmailOtpCreateManyInput | EmailOtpCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailOtpIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * EmailOtp update
   */
  export type EmailOtpUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailOtpInclude<ExtArgs> | null
    /**
     * The data needed to update a EmailOtp.
     */
    data: XOR<EmailOtpUpdateInput, EmailOtpUncheckedUpdateInput>
    /**
     * Choose, which EmailOtp to update.
     */
    where: EmailOtpWhereUniqueInput
  }

  /**
   * EmailOtp updateMany
   */
  export type EmailOtpUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update EmailOtps.
     */
    data: XOR<EmailOtpUpdateManyMutationInput, EmailOtpUncheckedUpdateManyInput>
    /**
     * Filter which EmailOtps to update
     */
    where?: EmailOtpWhereInput
    /**
     * Limit how many EmailOtps to update.
     */
    limit?: number
  }

  /**
   * EmailOtp updateManyAndReturn
   */
  export type EmailOtpUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * The data used to update EmailOtps.
     */
    data: XOR<EmailOtpUpdateManyMutationInput, EmailOtpUncheckedUpdateManyInput>
    /**
     * Filter which EmailOtps to update
     */
    where?: EmailOtpWhereInput
    /**
     * Limit how many EmailOtps to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailOtpIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * EmailOtp upsert
   */
  export type EmailOtpUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailOtpInclude<ExtArgs> | null
    /**
     * The filter to search for the EmailOtp to update in case it exists.
     */
    where: EmailOtpWhereUniqueInput
    /**
     * In case the EmailOtp found by the `where` argument doesn't exist, create a new EmailOtp with this data.
     */
    create: XOR<EmailOtpCreateInput, EmailOtpUncheckedCreateInput>
    /**
     * In case the EmailOtp was found with the provided `where` argument, update it with this data.
     */
    update: XOR<EmailOtpUpdateInput, EmailOtpUncheckedUpdateInput>
  }

  /**
   * EmailOtp delete
   */
  export type EmailOtpDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailOtpInclude<ExtArgs> | null
    /**
     * Filter which EmailOtp to delete.
     */
    where: EmailOtpWhereUniqueInput
  }

  /**
   * EmailOtp deleteMany
   */
  export type EmailOtpDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which EmailOtps to delete
     */
    where?: EmailOtpWhereInput
    /**
     * Limit how many EmailOtps to delete.
     */
    limit?: number
  }

  /**
   * EmailOtp without action
   */
  export type EmailOtpDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the EmailOtp
     */
    select?: EmailOtpSelect<ExtArgs> | null
    /**
     * Omit specific fields from the EmailOtp
     */
    omit?: EmailOtpOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: EmailOtpInclude<ExtArgs> | null
  }


  /**
   * Model TotpCredential
   */

  export type AggregateTotpCredential = {
    _count: TotpCredentialCountAggregateOutputType | null
    _min: TotpCredentialMinAggregateOutputType | null
    _max: TotpCredentialMaxAggregateOutputType | null
  }

  export type TotpCredentialMinAggregateOutputType = {
    userId: string | null
    encryptedSecret: string | null
    verifiedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type TotpCredentialMaxAggregateOutputType = {
    userId: string | null
    encryptedSecret: string | null
    verifiedAt: Date | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type TotpCredentialCountAggregateOutputType = {
    userId: number
    encryptedSecret: number
    verifiedAt: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type TotpCredentialMinAggregateInputType = {
    userId?: true
    encryptedSecret?: true
    verifiedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type TotpCredentialMaxAggregateInputType = {
    userId?: true
    encryptedSecret?: true
    verifiedAt?: true
    createdAt?: true
    updatedAt?: true
  }

  export type TotpCredentialCountAggregateInputType = {
    userId?: true
    encryptedSecret?: true
    verifiedAt?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type TotpCredentialAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which TotpCredential to aggregate.
     */
    where?: TotpCredentialWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of TotpCredentials to fetch.
     */
    orderBy?: TotpCredentialOrderByWithRelationInput | TotpCredentialOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: TotpCredentialWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` TotpCredentials from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` TotpCredentials.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned TotpCredentials
    **/
    _count?: true | TotpCredentialCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: TotpCredentialMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: TotpCredentialMaxAggregateInputType
  }

  export type GetTotpCredentialAggregateType<T extends TotpCredentialAggregateArgs> = {
        [P in keyof T & keyof AggregateTotpCredential]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateTotpCredential[P]>
      : GetScalarType<T[P], AggregateTotpCredential[P]>
  }




  export type TotpCredentialGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: TotpCredentialWhereInput
    orderBy?: TotpCredentialOrderByWithAggregationInput | TotpCredentialOrderByWithAggregationInput[]
    by: TotpCredentialScalarFieldEnum[] | TotpCredentialScalarFieldEnum
    having?: TotpCredentialScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: TotpCredentialCountAggregateInputType | true
    _min?: TotpCredentialMinAggregateInputType
    _max?: TotpCredentialMaxAggregateInputType
  }

  export type TotpCredentialGroupByOutputType = {
    userId: string
    encryptedSecret: string
    verifiedAt: Date | null
    createdAt: Date
    updatedAt: Date
    _count: TotpCredentialCountAggregateOutputType | null
    _min: TotpCredentialMinAggregateOutputType | null
    _max: TotpCredentialMaxAggregateOutputType | null
  }

  type GetTotpCredentialGroupByPayload<T extends TotpCredentialGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<TotpCredentialGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof TotpCredentialGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], TotpCredentialGroupByOutputType[P]>
            : GetScalarType<T[P], TotpCredentialGroupByOutputType[P]>
        }
      >
    >


  export type TotpCredentialSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    encryptedSecret?: boolean
    verifiedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["totpCredential"]>

  export type TotpCredentialSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    encryptedSecret?: boolean
    verifiedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["totpCredential"]>

  export type TotpCredentialSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    encryptedSecret?: boolean
    verifiedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["totpCredential"]>

  export type TotpCredentialSelectScalar = {
    userId?: boolean
    encryptedSecret?: boolean
    verifiedAt?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type TotpCredentialOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"userId" | "encryptedSecret" | "verifiedAt" | "createdAt" | "updatedAt", ExtArgs["result"]["totpCredential"]>
  export type TotpCredentialInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type TotpCredentialIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type TotpCredentialIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $TotpCredentialPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "TotpCredential"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      userId: string
      encryptedSecret: string
      verifiedAt: Date | null
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["totpCredential"]>
    composites: {}
  }

  type TotpCredentialGetPayload<S extends boolean | null | undefined | TotpCredentialDefaultArgs> = $Result.GetResult<Prisma.$TotpCredentialPayload, S>

  type TotpCredentialCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<TotpCredentialFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: TotpCredentialCountAggregateInputType | true
    }

  export interface TotpCredentialDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['TotpCredential'], meta: { name: 'TotpCredential' } }
    /**
     * Find zero or one TotpCredential that matches the filter.
     * @param {TotpCredentialFindUniqueArgs} args - Arguments to find a TotpCredential
     * @example
     * // Get one TotpCredential
     * const totpCredential = await prisma.totpCredential.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends TotpCredentialFindUniqueArgs>(args: SelectSubset<T, TotpCredentialFindUniqueArgs<ExtArgs>>): Prisma__TotpCredentialClient<$Result.GetResult<Prisma.$TotpCredentialPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one TotpCredential that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {TotpCredentialFindUniqueOrThrowArgs} args - Arguments to find a TotpCredential
     * @example
     * // Get one TotpCredential
     * const totpCredential = await prisma.totpCredential.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends TotpCredentialFindUniqueOrThrowArgs>(args: SelectSubset<T, TotpCredentialFindUniqueOrThrowArgs<ExtArgs>>): Prisma__TotpCredentialClient<$Result.GetResult<Prisma.$TotpCredentialPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first TotpCredential that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {TotpCredentialFindFirstArgs} args - Arguments to find a TotpCredential
     * @example
     * // Get one TotpCredential
     * const totpCredential = await prisma.totpCredential.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends TotpCredentialFindFirstArgs>(args?: SelectSubset<T, TotpCredentialFindFirstArgs<ExtArgs>>): Prisma__TotpCredentialClient<$Result.GetResult<Prisma.$TotpCredentialPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first TotpCredential that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {TotpCredentialFindFirstOrThrowArgs} args - Arguments to find a TotpCredential
     * @example
     * // Get one TotpCredential
     * const totpCredential = await prisma.totpCredential.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends TotpCredentialFindFirstOrThrowArgs>(args?: SelectSubset<T, TotpCredentialFindFirstOrThrowArgs<ExtArgs>>): Prisma__TotpCredentialClient<$Result.GetResult<Prisma.$TotpCredentialPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more TotpCredentials that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {TotpCredentialFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all TotpCredentials
     * const totpCredentials = await prisma.totpCredential.findMany()
     * 
     * // Get first 10 TotpCredentials
     * const totpCredentials = await prisma.totpCredential.findMany({ take: 10 })
     * 
     * // Only select the `userId`
     * const totpCredentialWithUserIdOnly = await prisma.totpCredential.findMany({ select: { userId: true } })
     * 
     */
    findMany<T extends TotpCredentialFindManyArgs>(args?: SelectSubset<T, TotpCredentialFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$TotpCredentialPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a TotpCredential.
     * @param {TotpCredentialCreateArgs} args - Arguments to create a TotpCredential.
     * @example
     * // Create one TotpCredential
     * const TotpCredential = await prisma.totpCredential.create({
     *   data: {
     *     // ... data to create a TotpCredential
     *   }
     * })
     * 
     */
    create<T extends TotpCredentialCreateArgs>(args: SelectSubset<T, TotpCredentialCreateArgs<ExtArgs>>): Prisma__TotpCredentialClient<$Result.GetResult<Prisma.$TotpCredentialPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many TotpCredentials.
     * @param {TotpCredentialCreateManyArgs} args - Arguments to create many TotpCredentials.
     * @example
     * // Create many TotpCredentials
     * const totpCredential = await prisma.totpCredential.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends TotpCredentialCreateManyArgs>(args?: SelectSubset<T, TotpCredentialCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many TotpCredentials and returns the data saved in the database.
     * @param {TotpCredentialCreateManyAndReturnArgs} args - Arguments to create many TotpCredentials.
     * @example
     * // Create many TotpCredentials
     * const totpCredential = await prisma.totpCredential.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many TotpCredentials and only return the `userId`
     * const totpCredentialWithUserIdOnly = await prisma.totpCredential.createManyAndReturn({
     *   select: { userId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends TotpCredentialCreateManyAndReturnArgs>(args?: SelectSubset<T, TotpCredentialCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$TotpCredentialPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a TotpCredential.
     * @param {TotpCredentialDeleteArgs} args - Arguments to delete one TotpCredential.
     * @example
     * // Delete one TotpCredential
     * const TotpCredential = await prisma.totpCredential.delete({
     *   where: {
     *     // ... filter to delete one TotpCredential
     *   }
     * })
     * 
     */
    delete<T extends TotpCredentialDeleteArgs>(args: SelectSubset<T, TotpCredentialDeleteArgs<ExtArgs>>): Prisma__TotpCredentialClient<$Result.GetResult<Prisma.$TotpCredentialPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one TotpCredential.
     * @param {TotpCredentialUpdateArgs} args - Arguments to update one TotpCredential.
     * @example
     * // Update one TotpCredential
     * const totpCredential = await prisma.totpCredential.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends TotpCredentialUpdateArgs>(args: SelectSubset<T, TotpCredentialUpdateArgs<ExtArgs>>): Prisma__TotpCredentialClient<$Result.GetResult<Prisma.$TotpCredentialPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more TotpCredentials.
     * @param {TotpCredentialDeleteManyArgs} args - Arguments to filter TotpCredentials to delete.
     * @example
     * // Delete a few TotpCredentials
     * const { count } = await prisma.totpCredential.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends TotpCredentialDeleteManyArgs>(args?: SelectSubset<T, TotpCredentialDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more TotpCredentials.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {TotpCredentialUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many TotpCredentials
     * const totpCredential = await prisma.totpCredential.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends TotpCredentialUpdateManyArgs>(args: SelectSubset<T, TotpCredentialUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more TotpCredentials and returns the data updated in the database.
     * @param {TotpCredentialUpdateManyAndReturnArgs} args - Arguments to update many TotpCredentials.
     * @example
     * // Update many TotpCredentials
     * const totpCredential = await prisma.totpCredential.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more TotpCredentials and only return the `userId`
     * const totpCredentialWithUserIdOnly = await prisma.totpCredential.updateManyAndReturn({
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
    updateManyAndReturn<T extends TotpCredentialUpdateManyAndReturnArgs>(args: SelectSubset<T, TotpCredentialUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$TotpCredentialPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one TotpCredential.
     * @param {TotpCredentialUpsertArgs} args - Arguments to update or create a TotpCredential.
     * @example
     * // Update or create a TotpCredential
     * const totpCredential = await prisma.totpCredential.upsert({
     *   create: {
     *     // ... data to create a TotpCredential
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the TotpCredential we want to update
     *   }
     * })
     */
    upsert<T extends TotpCredentialUpsertArgs>(args: SelectSubset<T, TotpCredentialUpsertArgs<ExtArgs>>): Prisma__TotpCredentialClient<$Result.GetResult<Prisma.$TotpCredentialPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of TotpCredentials.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {TotpCredentialCountArgs} args - Arguments to filter TotpCredentials to count.
     * @example
     * // Count the number of TotpCredentials
     * const count = await prisma.totpCredential.count({
     *   where: {
     *     // ... the filter for the TotpCredentials we want to count
     *   }
     * })
    **/
    count<T extends TotpCredentialCountArgs>(
      args?: Subset<T, TotpCredentialCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], TotpCredentialCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a TotpCredential.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {TotpCredentialAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends TotpCredentialAggregateArgs>(args: Subset<T, TotpCredentialAggregateArgs>): Prisma.PrismaPromise<GetTotpCredentialAggregateType<T>>

    /**
     * Group by TotpCredential.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {TotpCredentialGroupByArgs} args - Group by arguments.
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
      T extends TotpCredentialGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: TotpCredentialGroupByArgs['orderBy'] }
        : { orderBy?: TotpCredentialGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, TotpCredentialGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetTotpCredentialGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the TotpCredential model
   */
  readonly fields: TotpCredentialFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for TotpCredential.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__TotpCredentialClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the TotpCredential model
   */
  interface TotpCredentialFieldRefs {
    readonly userId: FieldRef<"TotpCredential", 'String'>
    readonly encryptedSecret: FieldRef<"TotpCredential", 'String'>
    readonly verifiedAt: FieldRef<"TotpCredential", 'DateTime'>
    readonly createdAt: FieldRef<"TotpCredential", 'DateTime'>
    readonly updatedAt: FieldRef<"TotpCredential", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * TotpCredential findUnique
   */
  export type TotpCredentialFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TotpCredential
     */
    select?: TotpCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TotpCredential
     */
    omit?: TotpCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: TotpCredentialInclude<ExtArgs> | null
    /**
     * Filter, which TotpCredential to fetch.
     */
    where: TotpCredentialWhereUniqueInput
  }

  /**
   * TotpCredential findUniqueOrThrow
   */
  export type TotpCredentialFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TotpCredential
     */
    select?: TotpCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TotpCredential
     */
    omit?: TotpCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: TotpCredentialInclude<ExtArgs> | null
    /**
     * Filter, which TotpCredential to fetch.
     */
    where: TotpCredentialWhereUniqueInput
  }

  /**
   * TotpCredential findFirst
   */
  export type TotpCredentialFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TotpCredential
     */
    select?: TotpCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TotpCredential
     */
    omit?: TotpCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: TotpCredentialInclude<ExtArgs> | null
    /**
     * Filter, which TotpCredential to fetch.
     */
    where?: TotpCredentialWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of TotpCredentials to fetch.
     */
    orderBy?: TotpCredentialOrderByWithRelationInput | TotpCredentialOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for TotpCredentials.
     */
    cursor?: TotpCredentialWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` TotpCredentials from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` TotpCredentials.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of TotpCredentials.
     */
    distinct?: TotpCredentialScalarFieldEnum | TotpCredentialScalarFieldEnum[]
  }

  /**
   * TotpCredential findFirstOrThrow
   */
  export type TotpCredentialFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TotpCredential
     */
    select?: TotpCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TotpCredential
     */
    omit?: TotpCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: TotpCredentialInclude<ExtArgs> | null
    /**
     * Filter, which TotpCredential to fetch.
     */
    where?: TotpCredentialWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of TotpCredentials to fetch.
     */
    orderBy?: TotpCredentialOrderByWithRelationInput | TotpCredentialOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for TotpCredentials.
     */
    cursor?: TotpCredentialWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` TotpCredentials from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` TotpCredentials.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of TotpCredentials.
     */
    distinct?: TotpCredentialScalarFieldEnum | TotpCredentialScalarFieldEnum[]
  }

  /**
   * TotpCredential findMany
   */
  export type TotpCredentialFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TotpCredential
     */
    select?: TotpCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TotpCredential
     */
    omit?: TotpCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: TotpCredentialInclude<ExtArgs> | null
    /**
     * Filter, which TotpCredentials to fetch.
     */
    where?: TotpCredentialWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of TotpCredentials to fetch.
     */
    orderBy?: TotpCredentialOrderByWithRelationInput | TotpCredentialOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing TotpCredentials.
     */
    cursor?: TotpCredentialWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` TotpCredentials from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` TotpCredentials.
     */
    skip?: number
    distinct?: TotpCredentialScalarFieldEnum | TotpCredentialScalarFieldEnum[]
  }

  /**
   * TotpCredential create
   */
  export type TotpCredentialCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TotpCredential
     */
    select?: TotpCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TotpCredential
     */
    omit?: TotpCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: TotpCredentialInclude<ExtArgs> | null
    /**
     * The data needed to create a TotpCredential.
     */
    data: XOR<TotpCredentialCreateInput, TotpCredentialUncheckedCreateInput>
  }

  /**
   * TotpCredential createMany
   */
  export type TotpCredentialCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many TotpCredentials.
     */
    data: TotpCredentialCreateManyInput | TotpCredentialCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * TotpCredential createManyAndReturn
   */
  export type TotpCredentialCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TotpCredential
     */
    select?: TotpCredentialSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the TotpCredential
     */
    omit?: TotpCredentialOmit<ExtArgs> | null
    /**
     * The data used to create many TotpCredentials.
     */
    data: TotpCredentialCreateManyInput | TotpCredentialCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: TotpCredentialIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * TotpCredential update
   */
  export type TotpCredentialUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TotpCredential
     */
    select?: TotpCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TotpCredential
     */
    omit?: TotpCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: TotpCredentialInclude<ExtArgs> | null
    /**
     * The data needed to update a TotpCredential.
     */
    data: XOR<TotpCredentialUpdateInput, TotpCredentialUncheckedUpdateInput>
    /**
     * Choose, which TotpCredential to update.
     */
    where: TotpCredentialWhereUniqueInput
  }

  /**
   * TotpCredential updateMany
   */
  export type TotpCredentialUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update TotpCredentials.
     */
    data: XOR<TotpCredentialUpdateManyMutationInput, TotpCredentialUncheckedUpdateManyInput>
    /**
     * Filter which TotpCredentials to update
     */
    where?: TotpCredentialWhereInput
    /**
     * Limit how many TotpCredentials to update.
     */
    limit?: number
  }

  /**
   * TotpCredential updateManyAndReturn
   */
  export type TotpCredentialUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TotpCredential
     */
    select?: TotpCredentialSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the TotpCredential
     */
    omit?: TotpCredentialOmit<ExtArgs> | null
    /**
     * The data used to update TotpCredentials.
     */
    data: XOR<TotpCredentialUpdateManyMutationInput, TotpCredentialUncheckedUpdateManyInput>
    /**
     * Filter which TotpCredentials to update
     */
    where?: TotpCredentialWhereInput
    /**
     * Limit how many TotpCredentials to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: TotpCredentialIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * TotpCredential upsert
   */
  export type TotpCredentialUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TotpCredential
     */
    select?: TotpCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TotpCredential
     */
    omit?: TotpCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: TotpCredentialInclude<ExtArgs> | null
    /**
     * The filter to search for the TotpCredential to update in case it exists.
     */
    where: TotpCredentialWhereUniqueInput
    /**
     * In case the TotpCredential found by the `where` argument doesn't exist, create a new TotpCredential with this data.
     */
    create: XOR<TotpCredentialCreateInput, TotpCredentialUncheckedCreateInput>
    /**
     * In case the TotpCredential was found with the provided `where` argument, update it with this data.
     */
    update: XOR<TotpCredentialUpdateInput, TotpCredentialUncheckedUpdateInput>
  }

  /**
   * TotpCredential delete
   */
  export type TotpCredentialDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TotpCredential
     */
    select?: TotpCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TotpCredential
     */
    omit?: TotpCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: TotpCredentialInclude<ExtArgs> | null
    /**
     * Filter which TotpCredential to delete.
     */
    where: TotpCredentialWhereUniqueInput
  }

  /**
   * TotpCredential deleteMany
   */
  export type TotpCredentialDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which TotpCredentials to delete
     */
    where?: TotpCredentialWhereInput
    /**
     * Limit how many TotpCredentials to delete.
     */
    limit?: number
  }

  /**
   * TotpCredential without action
   */
  export type TotpCredentialDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the TotpCredential
     */
    select?: TotpCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the TotpCredential
     */
    omit?: TotpCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: TotpCredentialInclude<ExtArgs> | null
  }


  /**
   * Model PasswordCredential
   */

  export type AggregatePasswordCredential = {
    _count: PasswordCredentialCountAggregateOutputType | null
    _min: PasswordCredentialMinAggregateOutputType | null
    _max: PasswordCredentialMaxAggregateOutputType | null
  }

  export type PasswordCredentialMinAggregateOutputType = {
    userId: string | null
    passwordHash: string | null
    updatedAt: Date | null
  }

  export type PasswordCredentialMaxAggregateOutputType = {
    userId: string | null
    passwordHash: string | null
    updatedAt: Date | null
  }

  export type PasswordCredentialCountAggregateOutputType = {
    userId: number
    passwordHash: number
    updatedAt: number
    _all: number
  }


  export type PasswordCredentialMinAggregateInputType = {
    userId?: true
    passwordHash?: true
    updatedAt?: true
  }

  export type PasswordCredentialMaxAggregateInputType = {
    userId?: true
    passwordHash?: true
    updatedAt?: true
  }

  export type PasswordCredentialCountAggregateInputType = {
    userId?: true
    passwordHash?: true
    updatedAt?: true
    _all?: true
  }

  export type PasswordCredentialAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PasswordCredential to aggregate.
     */
    where?: PasswordCredentialWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PasswordCredentials to fetch.
     */
    orderBy?: PasswordCredentialOrderByWithRelationInput | PasswordCredentialOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: PasswordCredentialWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PasswordCredentials from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PasswordCredentials.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned PasswordCredentials
    **/
    _count?: true | PasswordCredentialCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: PasswordCredentialMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: PasswordCredentialMaxAggregateInputType
  }

  export type GetPasswordCredentialAggregateType<T extends PasswordCredentialAggregateArgs> = {
        [P in keyof T & keyof AggregatePasswordCredential]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregatePasswordCredential[P]>
      : GetScalarType<T[P], AggregatePasswordCredential[P]>
  }




  export type PasswordCredentialGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PasswordCredentialWhereInput
    orderBy?: PasswordCredentialOrderByWithAggregationInput | PasswordCredentialOrderByWithAggregationInput[]
    by: PasswordCredentialScalarFieldEnum[] | PasswordCredentialScalarFieldEnum
    having?: PasswordCredentialScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: PasswordCredentialCountAggregateInputType | true
    _min?: PasswordCredentialMinAggregateInputType
    _max?: PasswordCredentialMaxAggregateInputType
  }

  export type PasswordCredentialGroupByOutputType = {
    userId: string
    passwordHash: string
    updatedAt: Date
    _count: PasswordCredentialCountAggregateOutputType | null
    _min: PasswordCredentialMinAggregateOutputType | null
    _max: PasswordCredentialMaxAggregateOutputType | null
  }

  type GetPasswordCredentialGroupByPayload<T extends PasswordCredentialGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<PasswordCredentialGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof PasswordCredentialGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], PasswordCredentialGroupByOutputType[P]>
            : GetScalarType<T[P], PasswordCredentialGroupByOutputType[P]>
        }
      >
    >


  export type PasswordCredentialSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    passwordHash?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["passwordCredential"]>

  export type PasswordCredentialSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    passwordHash?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["passwordCredential"]>

  export type PasswordCredentialSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    passwordHash?: boolean
    updatedAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["passwordCredential"]>

  export type PasswordCredentialSelectScalar = {
    userId?: boolean
    passwordHash?: boolean
    updatedAt?: boolean
  }

  export type PasswordCredentialOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"userId" | "passwordHash" | "updatedAt", ExtArgs["result"]["passwordCredential"]>
  export type PasswordCredentialInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type PasswordCredentialIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type PasswordCredentialIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $PasswordCredentialPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "PasswordCredential"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      userId: string
      passwordHash: string
      updatedAt: Date
    }, ExtArgs["result"]["passwordCredential"]>
    composites: {}
  }

  type PasswordCredentialGetPayload<S extends boolean | null | undefined | PasswordCredentialDefaultArgs> = $Result.GetResult<Prisma.$PasswordCredentialPayload, S>

  type PasswordCredentialCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<PasswordCredentialFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: PasswordCredentialCountAggregateInputType | true
    }

  export interface PasswordCredentialDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['PasswordCredential'], meta: { name: 'PasswordCredential' } }
    /**
     * Find zero or one PasswordCredential that matches the filter.
     * @param {PasswordCredentialFindUniqueArgs} args - Arguments to find a PasswordCredential
     * @example
     * // Get one PasswordCredential
     * const passwordCredential = await prisma.passwordCredential.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends PasswordCredentialFindUniqueArgs>(args: SelectSubset<T, PasswordCredentialFindUniqueArgs<ExtArgs>>): Prisma__PasswordCredentialClient<$Result.GetResult<Prisma.$PasswordCredentialPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one PasswordCredential that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {PasswordCredentialFindUniqueOrThrowArgs} args - Arguments to find a PasswordCredential
     * @example
     * // Get one PasswordCredential
     * const passwordCredential = await prisma.passwordCredential.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends PasswordCredentialFindUniqueOrThrowArgs>(args: SelectSubset<T, PasswordCredentialFindUniqueOrThrowArgs<ExtArgs>>): Prisma__PasswordCredentialClient<$Result.GetResult<Prisma.$PasswordCredentialPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PasswordCredential that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasswordCredentialFindFirstArgs} args - Arguments to find a PasswordCredential
     * @example
     * // Get one PasswordCredential
     * const passwordCredential = await prisma.passwordCredential.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends PasswordCredentialFindFirstArgs>(args?: SelectSubset<T, PasswordCredentialFindFirstArgs<ExtArgs>>): Prisma__PasswordCredentialClient<$Result.GetResult<Prisma.$PasswordCredentialPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PasswordCredential that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasswordCredentialFindFirstOrThrowArgs} args - Arguments to find a PasswordCredential
     * @example
     * // Get one PasswordCredential
     * const passwordCredential = await prisma.passwordCredential.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends PasswordCredentialFindFirstOrThrowArgs>(args?: SelectSubset<T, PasswordCredentialFindFirstOrThrowArgs<ExtArgs>>): Prisma__PasswordCredentialClient<$Result.GetResult<Prisma.$PasswordCredentialPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more PasswordCredentials that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasswordCredentialFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all PasswordCredentials
     * const passwordCredentials = await prisma.passwordCredential.findMany()
     * 
     * // Get first 10 PasswordCredentials
     * const passwordCredentials = await prisma.passwordCredential.findMany({ take: 10 })
     * 
     * // Only select the `userId`
     * const passwordCredentialWithUserIdOnly = await prisma.passwordCredential.findMany({ select: { userId: true } })
     * 
     */
    findMany<T extends PasswordCredentialFindManyArgs>(args?: SelectSubset<T, PasswordCredentialFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PasswordCredentialPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a PasswordCredential.
     * @param {PasswordCredentialCreateArgs} args - Arguments to create a PasswordCredential.
     * @example
     * // Create one PasswordCredential
     * const PasswordCredential = await prisma.passwordCredential.create({
     *   data: {
     *     // ... data to create a PasswordCredential
     *   }
     * })
     * 
     */
    create<T extends PasswordCredentialCreateArgs>(args: SelectSubset<T, PasswordCredentialCreateArgs<ExtArgs>>): Prisma__PasswordCredentialClient<$Result.GetResult<Prisma.$PasswordCredentialPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many PasswordCredentials.
     * @param {PasswordCredentialCreateManyArgs} args - Arguments to create many PasswordCredentials.
     * @example
     * // Create many PasswordCredentials
     * const passwordCredential = await prisma.passwordCredential.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends PasswordCredentialCreateManyArgs>(args?: SelectSubset<T, PasswordCredentialCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many PasswordCredentials and returns the data saved in the database.
     * @param {PasswordCredentialCreateManyAndReturnArgs} args - Arguments to create many PasswordCredentials.
     * @example
     * // Create many PasswordCredentials
     * const passwordCredential = await prisma.passwordCredential.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many PasswordCredentials and only return the `userId`
     * const passwordCredentialWithUserIdOnly = await prisma.passwordCredential.createManyAndReturn({
     *   select: { userId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends PasswordCredentialCreateManyAndReturnArgs>(args?: SelectSubset<T, PasswordCredentialCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PasswordCredentialPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a PasswordCredential.
     * @param {PasswordCredentialDeleteArgs} args - Arguments to delete one PasswordCredential.
     * @example
     * // Delete one PasswordCredential
     * const PasswordCredential = await prisma.passwordCredential.delete({
     *   where: {
     *     // ... filter to delete one PasswordCredential
     *   }
     * })
     * 
     */
    delete<T extends PasswordCredentialDeleteArgs>(args: SelectSubset<T, PasswordCredentialDeleteArgs<ExtArgs>>): Prisma__PasswordCredentialClient<$Result.GetResult<Prisma.$PasswordCredentialPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one PasswordCredential.
     * @param {PasswordCredentialUpdateArgs} args - Arguments to update one PasswordCredential.
     * @example
     * // Update one PasswordCredential
     * const passwordCredential = await prisma.passwordCredential.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends PasswordCredentialUpdateArgs>(args: SelectSubset<T, PasswordCredentialUpdateArgs<ExtArgs>>): Prisma__PasswordCredentialClient<$Result.GetResult<Prisma.$PasswordCredentialPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more PasswordCredentials.
     * @param {PasswordCredentialDeleteManyArgs} args - Arguments to filter PasswordCredentials to delete.
     * @example
     * // Delete a few PasswordCredentials
     * const { count } = await prisma.passwordCredential.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends PasswordCredentialDeleteManyArgs>(args?: SelectSubset<T, PasswordCredentialDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PasswordCredentials.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasswordCredentialUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many PasswordCredentials
     * const passwordCredential = await prisma.passwordCredential.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends PasswordCredentialUpdateManyArgs>(args: SelectSubset<T, PasswordCredentialUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PasswordCredentials and returns the data updated in the database.
     * @param {PasswordCredentialUpdateManyAndReturnArgs} args - Arguments to update many PasswordCredentials.
     * @example
     * // Update many PasswordCredentials
     * const passwordCredential = await prisma.passwordCredential.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more PasswordCredentials and only return the `userId`
     * const passwordCredentialWithUserIdOnly = await prisma.passwordCredential.updateManyAndReturn({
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
    updateManyAndReturn<T extends PasswordCredentialUpdateManyAndReturnArgs>(args: SelectSubset<T, PasswordCredentialUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PasswordCredentialPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one PasswordCredential.
     * @param {PasswordCredentialUpsertArgs} args - Arguments to update or create a PasswordCredential.
     * @example
     * // Update or create a PasswordCredential
     * const passwordCredential = await prisma.passwordCredential.upsert({
     *   create: {
     *     // ... data to create a PasswordCredential
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the PasswordCredential we want to update
     *   }
     * })
     */
    upsert<T extends PasswordCredentialUpsertArgs>(args: SelectSubset<T, PasswordCredentialUpsertArgs<ExtArgs>>): Prisma__PasswordCredentialClient<$Result.GetResult<Prisma.$PasswordCredentialPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of PasswordCredentials.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasswordCredentialCountArgs} args - Arguments to filter PasswordCredentials to count.
     * @example
     * // Count the number of PasswordCredentials
     * const count = await prisma.passwordCredential.count({
     *   where: {
     *     // ... the filter for the PasswordCredentials we want to count
     *   }
     * })
    **/
    count<T extends PasswordCredentialCountArgs>(
      args?: Subset<T, PasswordCredentialCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], PasswordCredentialCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a PasswordCredential.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasswordCredentialAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends PasswordCredentialAggregateArgs>(args: Subset<T, PasswordCredentialAggregateArgs>): Prisma.PrismaPromise<GetPasswordCredentialAggregateType<T>>

    /**
     * Group by PasswordCredential.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasswordCredentialGroupByArgs} args - Group by arguments.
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
      T extends PasswordCredentialGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: PasswordCredentialGroupByArgs['orderBy'] }
        : { orderBy?: PasswordCredentialGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, PasswordCredentialGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetPasswordCredentialGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the PasswordCredential model
   */
  readonly fields: PasswordCredentialFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for PasswordCredential.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__PasswordCredentialClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the PasswordCredential model
   */
  interface PasswordCredentialFieldRefs {
    readonly userId: FieldRef<"PasswordCredential", 'String'>
    readonly passwordHash: FieldRef<"PasswordCredential", 'String'>
    readonly updatedAt: FieldRef<"PasswordCredential", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * PasswordCredential findUnique
   */
  export type PasswordCredentialFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasswordCredential
     */
    select?: PasswordCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasswordCredential
     */
    omit?: PasswordCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasswordCredentialInclude<ExtArgs> | null
    /**
     * Filter, which PasswordCredential to fetch.
     */
    where: PasswordCredentialWhereUniqueInput
  }

  /**
   * PasswordCredential findUniqueOrThrow
   */
  export type PasswordCredentialFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasswordCredential
     */
    select?: PasswordCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasswordCredential
     */
    omit?: PasswordCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasswordCredentialInclude<ExtArgs> | null
    /**
     * Filter, which PasswordCredential to fetch.
     */
    where: PasswordCredentialWhereUniqueInput
  }

  /**
   * PasswordCredential findFirst
   */
  export type PasswordCredentialFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasswordCredential
     */
    select?: PasswordCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasswordCredential
     */
    omit?: PasswordCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasswordCredentialInclude<ExtArgs> | null
    /**
     * Filter, which PasswordCredential to fetch.
     */
    where?: PasswordCredentialWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PasswordCredentials to fetch.
     */
    orderBy?: PasswordCredentialOrderByWithRelationInput | PasswordCredentialOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PasswordCredentials.
     */
    cursor?: PasswordCredentialWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PasswordCredentials from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PasswordCredentials.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PasswordCredentials.
     */
    distinct?: PasswordCredentialScalarFieldEnum | PasswordCredentialScalarFieldEnum[]
  }

  /**
   * PasswordCredential findFirstOrThrow
   */
  export type PasswordCredentialFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasswordCredential
     */
    select?: PasswordCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasswordCredential
     */
    omit?: PasswordCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasswordCredentialInclude<ExtArgs> | null
    /**
     * Filter, which PasswordCredential to fetch.
     */
    where?: PasswordCredentialWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PasswordCredentials to fetch.
     */
    orderBy?: PasswordCredentialOrderByWithRelationInput | PasswordCredentialOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PasswordCredentials.
     */
    cursor?: PasswordCredentialWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PasswordCredentials from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PasswordCredentials.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PasswordCredentials.
     */
    distinct?: PasswordCredentialScalarFieldEnum | PasswordCredentialScalarFieldEnum[]
  }

  /**
   * PasswordCredential findMany
   */
  export type PasswordCredentialFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasswordCredential
     */
    select?: PasswordCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasswordCredential
     */
    omit?: PasswordCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasswordCredentialInclude<ExtArgs> | null
    /**
     * Filter, which PasswordCredentials to fetch.
     */
    where?: PasswordCredentialWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PasswordCredentials to fetch.
     */
    orderBy?: PasswordCredentialOrderByWithRelationInput | PasswordCredentialOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing PasswordCredentials.
     */
    cursor?: PasswordCredentialWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PasswordCredentials from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PasswordCredentials.
     */
    skip?: number
    distinct?: PasswordCredentialScalarFieldEnum | PasswordCredentialScalarFieldEnum[]
  }

  /**
   * PasswordCredential create
   */
  export type PasswordCredentialCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasswordCredential
     */
    select?: PasswordCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasswordCredential
     */
    omit?: PasswordCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasswordCredentialInclude<ExtArgs> | null
    /**
     * The data needed to create a PasswordCredential.
     */
    data: XOR<PasswordCredentialCreateInput, PasswordCredentialUncheckedCreateInput>
  }

  /**
   * PasswordCredential createMany
   */
  export type PasswordCredentialCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many PasswordCredentials.
     */
    data: PasswordCredentialCreateManyInput | PasswordCredentialCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * PasswordCredential createManyAndReturn
   */
  export type PasswordCredentialCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasswordCredential
     */
    select?: PasswordCredentialSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PasswordCredential
     */
    omit?: PasswordCredentialOmit<ExtArgs> | null
    /**
     * The data used to create many PasswordCredentials.
     */
    data: PasswordCredentialCreateManyInput | PasswordCredentialCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasswordCredentialIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * PasswordCredential update
   */
  export type PasswordCredentialUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasswordCredential
     */
    select?: PasswordCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasswordCredential
     */
    omit?: PasswordCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasswordCredentialInclude<ExtArgs> | null
    /**
     * The data needed to update a PasswordCredential.
     */
    data: XOR<PasswordCredentialUpdateInput, PasswordCredentialUncheckedUpdateInput>
    /**
     * Choose, which PasswordCredential to update.
     */
    where: PasswordCredentialWhereUniqueInput
  }

  /**
   * PasswordCredential updateMany
   */
  export type PasswordCredentialUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update PasswordCredentials.
     */
    data: XOR<PasswordCredentialUpdateManyMutationInput, PasswordCredentialUncheckedUpdateManyInput>
    /**
     * Filter which PasswordCredentials to update
     */
    where?: PasswordCredentialWhereInput
    /**
     * Limit how many PasswordCredentials to update.
     */
    limit?: number
  }

  /**
   * PasswordCredential updateManyAndReturn
   */
  export type PasswordCredentialUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasswordCredential
     */
    select?: PasswordCredentialSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PasswordCredential
     */
    omit?: PasswordCredentialOmit<ExtArgs> | null
    /**
     * The data used to update PasswordCredentials.
     */
    data: XOR<PasswordCredentialUpdateManyMutationInput, PasswordCredentialUncheckedUpdateManyInput>
    /**
     * Filter which PasswordCredentials to update
     */
    where?: PasswordCredentialWhereInput
    /**
     * Limit how many PasswordCredentials to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasswordCredentialIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * PasswordCredential upsert
   */
  export type PasswordCredentialUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasswordCredential
     */
    select?: PasswordCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasswordCredential
     */
    omit?: PasswordCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasswordCredentialInclude<ExtArgs> | null
    /**
     * The filter to search for the PasswordCredential to update in case it exists.
     */
    where: PasswordCredentialWhereUniqueInput
    /**
     * In case the PasswordCredential found by the `where` argument doesn't exist, create a new PasswordCredential with this data.
     */
    create: XOR<PasswordCredentialCreateInput, PasswordCredentialUncheckedCreateInput>
    /**
     * In case the PasswordCredential was found with the provided `where` argument, update it with this data.
     */
    update: XOR<PasswordCredentialUpdateInput, PasswordCredentialUncheckedUpdateInput>
  }

  /**
   * PasswordCredential delete
   */
  export type PasswordCredentialDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasswordCredential
     */
    select?: PasswordCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasswordCredential
     */
    omit?: PasswordCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasswordCredentialInclude<ExtArgs> | null
    /**
     * Filter which PasswordCredential to delete.
     */
    where: PasswordCredentialWhereUniqueInput
  }

  /**
   * PasswordCredential deleteMany
   */
  export type PasswordCredentialDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PasswordCredentials to delete
     */
    where?: PasswordCredentialWhereInput
    /**
     * Limit how many PasswordCredentials to delete.
     */
    limit?: number
  }

  /**
   * PasswordCredential without action
   */
  export type PasswordCredentialDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasswordCredential
     */
    select?: PasswordCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasswordCredential
     */
    omit?: PasswordCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasswordCredentialInclude<ExtArgs> | null
  }


  /**
   * Model Session
   */

  export type AggregateSession = {
    _count: SessionCountAggregateOutputType | null
    _min: SessionMinAggregateOutputType | null
    _max: SessionMaxAggregateOutputType | null
  }

  export type SessionMinAggregateOutputType = {
    id: string | null
    userId: string | null
    refreshTokenHash: string | null
    familyId: string | null
    lastActiveAt: Date | null
    userAgent: string | null
    ip: string | null
    expiresAt: Date | null
    revokedAt: Date | null
    createdAt: Date | null
  }

  export type SessionMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    refreshTokenHash: string | null
    familyId: string | null
    lastActiveAt: Date | null
    userAgent: string | null
    ip: string | null
    expiresAt: Date | null
    revokedAt: Date | null
    createdAt: Date | null
  }

  export type SessionCountAggregateOutputType = {
    id: number
    userId: number
    refreshTokenHash: number
    familyId: number
    lastActiveAt: number
    userAgent: number
    ip: number
    expiresAt: number
    revokedAt: number
    createdAt: number
    _all: number
  }


  export type SessionMinAggregateInputType = {
    id?: true
    userId?: true
    refreshTokenHash?: true
    familyId?: true
    lastActiveAt?: true
    userAgent?: true
    ip?: true
    expiresAt?: true
    revokedAt?: true
    createdAt?: true
  }

  export type SessionMaxAggregateInputType = {
    id?: true
    userId?: true
    refreshTokenHash?: true
    familyId?: true
    lastActiveAt?: true
    userAgent?: true
    ip?: true
    expiresAt?: true
    revokedAt?: true
    createdAt?: true
  }

  export type SessionCountAggregateInputType = {
    id?: true
    userId?: true
    refreshTokenHash?: true
    familyId?: true
    lastActiveAt?: true
    userAgent?: true
    ip?: true
    expiresAt?: true
    revokedAt?: true
    createdAt?: true
    _all?: true
  }

  export type SessionAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Session to aggregate.
     */
    where?: SessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Sessions to fetch.
     */
    orderBy?: SessionOrderByWithRelationInput | SessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: SessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Sessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Sessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Sessions
    **/
    _count?: true | SessionCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: SessionMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: SessionMaxAggregateInputType
  }

  export type GetSessionAggregateType<T extends SessionAggregateArgs> = {
        [P in keyof T & keyof AggregateSession]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateSession[P]>
      : GetScalarType<T[P], AggregateSession[P]>
  }




  export type SessionGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: SessionWhereInput
    orderBy?: SessionOrderByWithAggregationInput | SessionOrderByWithAggregationInput[]
    by: SessionScalarFieldEnum[] | SessionScalarFieldEnum
    having?: SessionScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: SessionCountAggregateInputType | true
    _min?: SessionMinAggregateInputType
    _max?: SessionMaxAggregateInputType
  }

  export type SessionGroupByOutputType = {
    id: string
    userId: string
    refreshTokenHash: string
    familyId: string
    lastActiveAt: Date
    userAgent: string | null
    ip: string | null
    expiresAt: Date
    revokedAt: Date | null
    createdAt: Date
    _count: SessionCountAggregateOutputType | null
    _min: SessionMinAggregateOutputType | null
    _max: SessionMaxAggregateOutputType | null
  }

  type GetSessionGroupByPayload<T extends SessionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<SessionGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof SessionGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], SessionGroupByOutputType[P]>
            : GetScalarType<T[P], SessionGroupByOutputType[P]>
        }
      >
    >


  export type SessionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    refreshTokenHash?: boolean
    familyId?: boolean
    lastActiveAt?: boolean
    userAgent?: boolean
    ip?: boolean
    expiresAt?: boolean
    revokedAt?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["session"]>

  export type SessionSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    refreshTokenHash?: boolean
    familyId?: boolean
    lastActiveAt?: boolean
    userAgent?: boolean
    ip?: boolean
    expiresAt?: boolean
    revokedAt?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["session"]>

  export type SessionSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    refreshTokenHash?: boolean
    familyId?: boolean
    lastActiveAt?: boolean
    userAgent?: boolean
    ip?: boolean
    expiresAt?: boolean
    revokedAt?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["session"]>

  export type SessionSelectScalar = {
    id?: boolean
    userId?: boolean
    refreshTokenHash?: boolean
    familyId?: boolean
    lastActiveAt?: boolean
    userAgent?: boolean
    ip?: boolean
    expiresAt?: boolean
    revokedAt?: boolean
    createdAt?: boolean
  }

  export type SessionOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "refreshTokenHash" | "familyId" | "lastActiveAt" | "userAgent" | "ip" | "expiresAt" | "revokedAt" | "createdAt", ExtArgs["result"]["session"]>
  export type SessionInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type SessionIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type SessionIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $SessionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Session"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      refreshTokenHash: string
      familyId: string
      lastActiveAt: Date
      userAgent: string | null
      ip: string | null
      expiresAt: Date
      revokedAt: Date | null
      createdAt: Date
    }, ExtArgs["result"]["session"]>
    composites: {}
  }

  type SessionGetPayload<S extends boolean | null | undefined | SessionDefaultArgs> = $Result.GetResult<Prisma.$SessionPayload, S>

  type SessionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<SessionFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: SessionCountAggregateInputType | true
    }

  export interface SessionDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Session'], meta: { name: 'Session' } }
    /**
     * Find zero or one Session that matches the filter.
     * @param {SessionFindUniqueArgs} args - Arguments to find a Session
     * @example
     * // Get one Session
     * const session = await prisma.session.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends SessionFindUniqueArgs>(args: SelectSubset<T, SessionFindUniqueArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Session that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {SessionFindUniqueOrThrowArgs} args - Arguments to find a Session
     * @example
     * // Get one Session
     * const session = await prisma.session.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends SessionFindUniqueOrThrowArgs>(args: SelectSubset<T, SessionFindUniqueOrThrowArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Session that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionFindFirstArgs} args - Arguments to find a Session
     * @example
     * // Get one Session
     * const session = await prisma.session.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends SessionFindFirstArgs>(args?: SelectSubset<T, SessionFindFirstArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Session that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionFindFirstOrThrowArgs} args - Arguments to find a Session
     * @example
     * // Get one Session
     * const session = await prisma.session.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends SessionFindFirstOrThrowArgs>(args?: SelectSubset<T, SessionFindFirstOrThrowArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Sessions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Sessions
     * const sessions = await prisma.session.findMany()
     * 
     * // Get first 10 Sessions
     * const sessions = await prisma.session.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const sessionWithIdOnly = await prisma.session.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends SessionFindManyArgs>(args?: SelectSubset<T, SessionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Session.
     * @param {SessionCreateArgs} args - Arguments to create a Session.
     * @example
     * // Create one Session
     * const Session = await prisma.session.create({
     *   data: {
     *     // ... data to create a Session
     *   }
     * })
     * 
     */
    create<T extends SessionCreateArgs>(args: SelectSubset<T, SessionCreateArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Sessions.
     * @param {SessionCreateManyArgs} args - Arguments to create many Sessions.
     * @example
     * // Create many Sessions
     * const session = await prisma.session.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends SessionCreateManyArgs>(args?: SelectSubset<T, SessionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Sessions and returns the data saved in the database.
     * @param {SessionCreateManyAndReturnArgs} args - Arguments to create many Sessions.
     * @example
     * // Create many Sessions
     * const session = await prisma.session.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Sessions and only return the `id`
     * const sessionWithIdOnly = await prisma.session.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends SessionCreateManyAndReturnArgs>(args?: SelectSubset<T, SessionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Session.
     * @param {SessionDeleteArgs} args - Arguments to delete one Session.
     * @example
     * // Delete one Session
     * const Session = await prisma.session.delete({
     *   where: {
     *     // ... filter to delete one Session
     *   }
     * })
     * 
     */
    delete<T extends SessionDeleteArgs>(args: SelectSubset<T, SessionDeleteArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Session.
     * @param {SessionUpdateArgs} args - Arguments to update one Session.
     * @example
     * // Update one Session
     * const session = await prisma.session.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends SessionUpdateArgs>(args: SelectSubset<T, SessionUpdateArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Sessions.
     * @param {SessionDeleteManyArgs} args - Arguments to filter Sessions to delete.
     * @example
     * // Delete a few Sessions
     * const { count } = await prisma.session.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends SessionDeleteManyArgs>(args?: SelectSubset<T, SessionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Sessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Sessions
     * const session = await prisma.session.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends SessionUpdateManyArgs>(args: SelectSubset<T, SessionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Sessions and returns the data updated in the database.
     * @param {SessionUpdateManyAndReturnArgs} args - Arguments to update many Sessions.
     * @example
     * // Update many Sessions
     * const session = await prisma.session.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Sessions and only return the `id`
     * const sessionWithIdOnly = await prisma.session.updateManyAndReturn({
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
    updateManyAndReturn<T extends SessionUpdateManyAndReturnArgs>(args: SelectSubset<T, SessionUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Session.
     * @param {SessionUpsertArgs} args - Arguments to update or create a Session.
     * @example
     * // Update or create a Session
     * const session = await prisma.session.upsert({
     *   create: {
     *     // ... data to create a Session
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Session we want to update
     *   }
     * })
     */
    upsert<T extends SessionUpsertArgs>(args: SelectSubset<T, SessionUpsertArgs<ExtArgs>>): Prisma__SessionClient<$Result.GetResult<Prisma.$SessionPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Sessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionCountArgs} args - Arguments to filter Sessions to count.
     * @example
     * // Count the number of Sessions
     * const count = await prisma.session.count({
     *   where: {
     *     // ... the filter for the Sessions we want to count
     *   }
     * })
    **/
    count<T extends SessionCountArgs>(
      args?: Subset<T, SessionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], SessionCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Session.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends SessionAggregateArgs>(args: Subset<T, SessionAggregateArgs>): Prisma.PrismaPromise<GetSessionAggregateType<T>>

    /**
     * Group by Session.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SessionGroupByArgs} args - Group by arguments.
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
      T extends SessionGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: SessionGroupByArgs['orderBy'] }
        : { orderBy?: SessionGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, SessionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetSessionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Session model
   */
  readonly fields: SessionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Session.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__SessionClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the Session model
   */
  interface SessionFieldRefs {
    readonly id: FieldRef<"Session", 'String'>
    readonly userId: FieldRef<"Session", 'String'>
    readonly refreshTokenHash: FieldRef<"Session", 'String'>
    readonly familyId: FieldRef<"Session", 'String'>
    readonly lastActiveAt: FieldRef<"Session", 'DateTime'>
    readonly userAgent: FieldRef<"Session", 'String'>
    readonly ip: FieldRef<"Session", 'String'>
    readonly expiresAt: FieldRef<"Session", 'DateTime'>
    readonly revokedAt: FieldRef<"Session", 'DateTime'>
    readonly createdAt: FieldRef<"Session", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Session findUnique
   */
  export type SessionFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SessionInclude<ExtArgs> | null
    /**
     * Filter, which Session to fetch.
     */
    where: SessionWhereUniqueInput
  }

  /**
   * Session findUniqueOrThrow
   */
  export type SessionFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SessionInclude<ExtArgs> | null
    /**
     * Filter, which Session to fetch.
     */
    where: SessionWhereUniqueInput
  }

  /**
   * Session findFirst
   */
  export type SessionFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SessionInclude<ExtArgs> | null
    /**
     * Filter, which Session to fetch.
     */
    where?: SessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Sessions to fetch.
     */
    orderBy?: SessionOrderByWithRelationInput | SessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Sessions.
     */
    cursor?: SessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Sessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Sessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Sessions.
     */
    distinct?: SessionScalarFieldEnum | SessionScalarFieldEnum[]
  }

  /**
   * Session findFirstOrThrow
   */
  export type SessionFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SessionInclude<ExtArgs> | null
    /**
     * Filter, which Session to fetch.
     */
    where?: SessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Sessions to fetch.
     */
    orderBy?: SessionOrderByWithRelationInput | SessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Sessions.
     */
    cursor?: SessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Sessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Sessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Sessions.
     */
    distinct?: SessionScalarFieldEnum | SessionScalarFieldEnum[]
  }

  /**
   * Session findMany
   */
  export type SessionFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SessionInclude<ExtArgs> | null
    /**
     * Filter, which Sessions to fetch.
     */
    where?: SessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Sessions to fetch.
     */
    orderBy?: SessionOrderByWithRelationInput | SessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Sessions.
     */
    cursor?: SessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Sessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Sessions.
     */
    skip?: number
    distinct?: SessionScalarFieldEnum | SessionScalarFieldEnum[]
  }

  /**
   * Session create
   */
  export type SessionCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SessionInclude<ExtArgs> | null
    /**
     * The data needed to create a Session.
     */
    data: XOR<SessionCreateInput, SessionUncheckedCreateInput>
  }

  /**
   * Session createMany
   */
  export type SessionCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Sessions.
     */
    data: SessionCreateManyInput | SessionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Session createManyAndReturn
   */
  export type SessionCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * The data used to create many Sessions.
     */
    data: SessionCreateManyInput | SessionCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SessionIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * Session update
   */
  export type SessionUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SessionInclude<ExtArgs> | null
    /**
     * The data needed to update a Session.
     */
    data: XOR<SessionUpdateInput, SessionUncheckedUpdateInput>
    /**
     * Choose, which Session to update.
     */
    where: SessionWhereUniqueInput
  }

  /**
   * Session updateMany
   */
  export type SessionUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Sessions.
     */
    data: XOR<SessionUpdateManyMutationInput, SessionUncheckedUpdateManyInput>
    /**
     * Filter which Sessions to update
     */
    where?: SessionWhereInput
    /**
     * Limit how many Sessions to update.
     */
    limit?: number
  }

  /**
   * Session updateManyAndReturn
   */
  export type SessionUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * The data used to update Sessions.
     */
    data: XOR<SessionUpdateManyMutationInput, SessionUncheckedUpdateManyInput>
    /**
     * Filter which Sessions to update
     */
    where?: SessionWhereInput
    /**
     * Limit how many Sessions to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SessionIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * Session upsert
   */
  export type SessionUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SessionInclude<ExtArgs> | null
    /**
     * The filter to search for the Session to update in case it exists.
     */
    where: SessionWhereUniqueInput
    /**
     * In case the Session found by the `where` argument doesn't exist, create a new Session with this data.
     */
    create: XOR<SessionCreateInput, SessionUncheckedCreateInput>
    /**
     * In case the Session was found with the provided `where` argument, update it with this data.
     */
    update: XOR<SessionUpdateInput, SessionUncheckedUpdateInput>
  }

  /**
   * Session delete
   */
  export type SessionDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SessionInclude<ExtArgs> | null
    /**
     * Filter which Session to delete.
     */
    where: SessionWhereUniqueInput
  }

  /**
   * Session deleteMany
   */
  export type SessionDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Sessions to delete
     */
    where?: SessionWhereInput
    /**
     * Limit how many Sessions to delete.
     */
    limit?: number
  }

  /**
   * Session without action
   */
  export type SessionDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Session
     */
    select?: SessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Session
     */
    omit?: SessionOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: SessionInclude<ExtArgs> | null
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
   * Model OAuthAccount
   */

  export type AggregateOAuthAccount = {
    _count: OAuthAccountCountAggregateOutputType | null
    _min: OAuthAccountMinAggregateOutputType | null
    _max: OAuthAccountMaxAggregateOutputType | null
  }

  export type OAuthAccountMinAggregateOutputType = {
    id: string | null
    userId: string | null
    provider: string | null
    providerAccountId: string | null
    email: string | null
    createdAt: Date | null
  }

  export type OAuthAccountMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    provider: string | null
    providerAccountId: string | null
    email: string | null
    createdAt: Date | null
  }

  export type OAuthAccountCountAggregateOutputType = {
    id: number
    userId: number
    provider: number
    providerAccountId: number
    email: number
    createdAt: number
    _all: number
  }


  export type OAuthAccountMinAggregateInputType = {
    id?: true
    userId?: true
    provider?: true
    providerAccountId?: true
    email?: true
    createdAt?: true
  }

  export type OAuthAccountMaxAggregateInputType = {
    id?: true
    userId?: true
    provider?: true
    providerAccountId?: true
    email?: true
    createdAt?: true
  }

  export type OAuthAccountCountAggregateInputType = {
    id?: true
    userId?: true
    provider?: true
    providerAccountId?: true
    email?: true
    createdAt?: true
    _all?: true
  }

  export type OAuthAccountAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which OAuthAccount to aggregate.
     */
    where?: OAuthAccountWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OAuthAccounts to fetch.
     */
    orderBy?: OAuthAccountOrderByWithRelationInput | OAuthAccountOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: OAuthAccountWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OAuthAccounts from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OAuthAccounts.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned OAuthAccounts
    **/
    _count?: true | OAuthAccountCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: OAuthAccountMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: OAuthAccountMaxAggregateInputType
  }

  export type GetOAuthAccountAggregateType<T extends OAuthAccountAggregateArgs> = {
        [P in keyof T & keyof AggregateOAuthAccount]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateOAuthAccount[P]>
      : GetScalarType<T[P], AggregateOAuthAccount[P]>
  }




  export type OAuthAccountGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: OAuthAccountWhereInput
    orderBy?: OAuthAccountOrderByWithAggregationInput | OAuthAccountOrderByWithAggregationInput[]
    by: OAuthAccountScalarFieldEnum[] | OAuthAccountScalarFieldEnum
    having?: OAuthAccountScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: OAuthAccountCountAggregateInputType | true
    _min?: OAuthAccountMinAggregateInputType
    _max?: OAuthAccountMaxAggregateInputType
  }

  export type OAuthAccountGroupByOutputType = {
    id: string
    userId: string
    provider: string
    providerAccountId: string
    email: string
    createdAt: Date
    _count: OAuthAccountCountAggregateOutputType | null
    _min: OAuthAccountMinAggregateOutputType | null
    _max: OAuthAccountMaxAggregateOutputType | null
  }

  type GetOAuthAccountGroupByPayload<T extends OAuthAccountGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<OAuthAccountGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof OAuthAccountGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], OAuthAccountGroupByOutputType[P]>
            : GetScalarType<T[P], OAuthAccountGroupByOutputType[P]>
        }
      >
    >


  export type OAuthAccountSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    provider?: boolean
    providerAccountId?: boolean
    email?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["oAuthAccount"]>

  export type OAuthAccountSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    provider?: boolean
    providerAccountId?: boolean
    email?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["oAuthAccount"]>

  export type OAuthAccountSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    provider?: boolean
    providerAccountId?: boolean
    email?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["oAuthAccount"]>

  export type OAuthAccountSelectScalar = {
    id?: boolean
    userId?: boolean
    provider?: boolean
    providerAccountId?: boolean
    email?: boolean
    createdAt?: boolean
  }

  export type OAuthAccountOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "provider" | "providerAccountId" | "email" | "createdAt", ExtArgs["result"]["oAuthAccount"]>
  export type OAuthAccountInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type OAuthAccountIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type OAuthAccountIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $OAuthAccountPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "OAuthAccount"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      provider: string
      providerAccountId: string
      email: string
      createdAt: Date
    }, ExtArgs["result"]["oAuthAccount"]>
    composites: {}
  }

  type OAuthAccountGetPayload<S extends boolean | null | undefined | OAuthAccountDefaultArgs> = $Result.GetResult<Prisma.$OAuthAccountPayload, S>

  type OAuthAccountCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<OAuthAccountFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: OAuthAccountCountAggregateInputType | true
    }

  export interface OAuthAccountDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['OAuthAccount'], meta: { name: 'OAuthAccount' } }
    /**
     * Find zero or one OAuthAccount that matches the filter.
     * @param {OAuthAccountFindUniqueArgs} args - Arguments to find a OAuthAccount
     * @example
     * // Get one OAuthAccount
     * const oAuthAccount = await prisma.oAuthAccount.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends OAuthAccountFindUniqueArgs>(args: SelectSubset<T, OAuthAccountFindUniqueArgs<ExtArgs>>): Prisma__OAuthAccountClient<$Result.GetResult<Prisma.$OAuthAccountPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one OAuthAccount that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {OAuthAccountFindUniqueOrThrowArgs} args - Arguments to find a OAuthAccount
     * @example
     * // Get one OAuthAccount
     * const oAuthAccount = await prisma.oAuthAccount.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends OAuthAccountFindUniqueOrThrowArgs>(args: SelectSubset<T, OAuthAccountFindUniqueOrThrowArgs<ExtArgs>>): Prisma__OAuthAccountClient<$Result.GetResult<Prisma.$OAuthAccountPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first OAuthAccount that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OAuthAccountFindFirstArgs} args - Arguments to find a OAuthAccount
     * @example
     * // Get one OAuthAccount
     * const oAuthAccount = await prisma.oAuthAccount.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends OAuthAccountFindFirstArgs>(args?: SelectSubset<T, OAuthAccountFindFirstArgs<ExtArgs>>): Prisma__OAuthAccountClient<$Result.GetResult<Prisma.$OAuthAccountPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first OAuthAccount that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OAuthAccountFindFirstOrThrowArgs} args - Arguments to find a OAuthAccount
     * @example
     * // Get one OAuthAccount
     * const oAuthAccount = await prisma.oAuthAccount.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends OAuthAccountFindFirstOrThrowArgs>(args?: SelectSubset<T, OAuthAccountFindFirstOrThrowArgs<ExtArgs>>): Prisma__OAuthAccountClient<$Result.GetResult<Prisma.$OAuthAccountPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more OAuthAccounts that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OAuthAccountFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all OAuthAccounts
     * const oAuthAccounts = await prisma.oAuthAccount.findMany()
     * 
     * // Get first 10 OAuthAccounts
     * const oAuthAccounts = await prisma.oAuthAccount.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const oAuthAccountWithIdOnly = await prisma.oAuthAccount.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends OAuthAccountFindManyArgs>(args?: SelectSubset<T, OAuthAccountFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OAuthAccountPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a OAuthAccount.
     * @param {OAuthAccountCreateArgs} args - Arguments to create a OAuthAccount.
     * @example
     * // Create one OAuthAccount
     * const OAuthAccount = await prisma.oAuthAccount.create({
     *   data: {
     *     // ... data to create a OAuthAccount
     *   }
     * })
     * 
     */
    create<T extends OAuthAccountCreateArgs>(args: SelectSubset<T, OAuthAccountCreateArgs<ExtArgs>>): Prisma__OAuthAccountClient<$Result.GetResult<Prisma.$OAuthAccountPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many OAuthAccounts.
     * @param {OAuthAccountCreateManyArgs} args - Arguments to create many OAuthAccounts.
     * @example
     * // Create many OAuthAccounts
     * const oAuthAccount = await prisma.oAuthAccount.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends OAuthAccountCreateManyArgs>(args?: SelectSubset<T, OAuthAccountCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many OAuthAccounts and returns the data saved in the database.
     * @param {OAuthAccountCreateManyAndReturnArgs} args - Arguments to create many OAuthAccounts.
     * @example
     * // Create many OAuthAccounts
     * const oAuthAccount = await prisma.oAuthAccount.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many OAuthAccounts and only return the `id`
     * const oAuthAccountWithIdOnly = await prisma.oAuthAccount.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends OAuthAccountCreateManyAndReturnArgs>(args?: SelectSubset<T, OAuthAccountCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OAuthAccountPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a OAuthAccount.
     * @param {OAuthAccountDeleteArgs} args - Arguments to delete one OAuthAccount.
     * @example
     * // Delete one OAuthAccount
     * const OAuthAccount = await prisma.oAuthAccount.delete({
     *   where: {
     *     // ... filter to delete one OAuthAccount
     *   }
     * })
     * 
     */
    delete<T extends OAuthAccountDeleteArgs>(args: SelectSubset<T, OAuthAccountDeleteArgs<ExtArgs>>): Prisma__OAuthAccountClient<$Result.GetResult<Prisma.$OAuthAccountPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one OAuthAccount.
     * @param {OAuthAccountUpdateArgs} args - Arguments to update one OAuthAccount.
     * @example
     * // Update one OAuthAccount
     * const oAuthAccount = await prisma.oAuthAccount.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends OAuthAccountUpdateArgs>(args: SelectSubset<T, OAuthAccountUpdateArgs<ExtArgs>>): Prisma__OAuthAccountClient<$Result.GetResult<Prisma.$OAuthAccountPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more OAuthAccounts.
     * @param {OAuthAccountDeleteManyArgs} args - Arguments to filter OAuthAccounts to delete.
     * @example
     * // Delete a few OAuthAccounts
     * const { count } = await prisma.oAuthAccount.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends OAuthAccountDeleteManyArgs>(args?: SelectSubset<T, OAuthAccountDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more OAuthAccounts.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OAuthAccountUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many OAuthAccounts
     * const oAuthAccount = await prisma.oAuthAccount.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends OAuthAccountUpdateManyArgs>(args: SelectSubset<T, OAuthAccountUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more OAuthAccounts and returns the data updated in the database.
     * @param {OAuthAccountUpdateManyAndReturnArgs} args - Arguments to update many OAuthAccounts.
     * @example
     * // Update many OAuthAccounts
     * const oAuthAccount = await prisma.oAuthAccount.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more OAuthAccounts and only return the `id`
     * const oAuthAccountWithIdOnly = await prisma.oAuthAccount.updateManyAndReturn({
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
    updateManyAndReturn<T extends OAuthAccountUpdateManyAndReturnArgs>(args: SelectSubset<T, OAuthAccountUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$OAuthAccountPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one OAuthAccount.
     * @param {OAuthAccountUpsertArgs} args - Arguments to update or create a OAuthAccount.
     * @example
     * // Update or create a OAuthAccount
     * const oAuthAccount = await prisma.oAuthAccount.upsert({
     *   create: {
     *     // ... data to create a OAuthAccount
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the OAuthAccount we want to update
     *   }
     * })
     */
    upsert<T extends OAuthAccountUpsertArgs>(args: SelectSubset<T, OAuthAccountUpsertArgs<ExtArgs>>): Prisma__OAuthAccountClient<$Result.GetResult<Prisma.$OAuthAccountPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of OAuthAccounts.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OAuthAccountCountArgs} args - Arguments to filter OAuthAccounts to count.
     * @example
     * // Count the number of OAuthAccounts
     * const count = await prisma.oAuthAccount.count({
     *   where: {
     *     // ... the filter for the OAuthAccounts we want to count
     *   }
     * })
    **/
    count<T extends OAuthAccountCountArgs>(
      args?: Subset<T, OAuthAccountCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], OAuthAccountCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a OAuthAccount.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OAuthAccountAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends OAuthAccountAggregateArgs>(args: Subset<T, OAuthAccountAggregateArgs>): Prisma.PrismaPromise<GetOAuthAccountAggregateType<T>>

    /**
     * Group by OAuthAccount.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {OAuthAccountGroupByArgs} args - Group by arguments.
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
      T extends OAuthAccountGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: OAuthAccountGroupByArgs['orderBy'] }
        : { orderBy?: OAuthAccountGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, OAuthAccountGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetOAuthAccountGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the OAuthAccount model
   */
  readonly fields: OAuthAccountFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for OAuthAccount.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__OAuthAccountClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the OAuthAccount model
   */
  interface OAuthAccountFieldRefs {
    readonly id: FieldRef<"OAuthAccount", 'String'>
    readonly userId: FieldRef<"OAuthAccount", 'String'>
    readonly provider: FieldRef<"OAuthAccount", 'String'>
    readonly providerAccountId: FieldRef<"OAuthAccount", 'String'>
    readonly email: FieldRef<"OAuthAccount", 'String'>
    readonly createdAt: FieldRef<"OAuthAccount", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * OAuthAccount findUnique
   */
  export type OAuthAccountFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OAuthAccount
     */
    select?: OAuthAccountSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OAuthAccount
     */
    omit?: OAuthAccountOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OAuthAccountInclude<ExtArgs> | null
    /**
     * Filter, which OAuthAccount to fetch.
     */
    where: OAuthAccountWhereUniqueInput
  }

  /**
   * OAuthAccount findUniqueOrThrow
   */
  export type OAuthAccountFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OAuthAccount
     */
    select?: OAuthAccountSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OAuthAccount
     */
    omit?: OAuthAccountOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OAuthAccountInclude<ExtArgs> | null
    /**
     * Filter, which OAuthAccount to fetch.
     */
    where: OAuthAccountWhereUniqueInput
  }

  /**
   * OAuthAccount findFirst
   */
  export type OAuthAccountFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OAuthAccount
     */
    select?: OAuthAccountSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OAuthAccount
     */
    omit?: OAuthAccountOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OAuthAccountInclude<ExtArgs> | null
    /**
     * Filter, which OAuthAccount to fetch.
     */
    where?: OAuthAccountWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OAuthAccounts to fetch.
     */
    orderBy?: OAuthAccountOrderByWithRelationInput | OAuthAccountOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for OAuthAccounts.
     */
    cursor?: OAuthAccountWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OAuthAccounts from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OAuthAccounts.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of OAuthAccounts.
     */
    distinct?: OAuthAccountScalarFieldEnum | OAuthAccountScalarFieldEnum[]
  }

  /**
   * OAuthAccount findFirstOrThrow
   */
  export type OAuthAccountFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OAuthAccount
     */
    select?: OAuthAccountSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OAuthAccount
     */
    omit?: OAuthAccountOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OAuthAccountInclude<ExtArgs> | null
    /**
     * Filter, which OAuthAccount to fetch.
     */
    where?: OAuthAccountWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OAuthAccounts to fetch.
     */
    orderBy?: OAuthAccountOrderByWithRelationInput | OAuthAccountOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for OAuthAccounts.
     */
    cursor?: OAuthAccountWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OAuthAccounts from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OAuthAccounts.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of OAuthAccounts.
     */
    distinct?: OAuthAccountScalarFieldEnum | OAuthAccountScalarFieldEnum[]
  }

  /**
   * OAuthAccount findMany
   */
  export type OAuthAccountFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OAuthAccount
     */
    select?: OAuthAccountSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OAuthAccount
     */
    omit?: OAuthAccountOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OAuthAccountInclude<ExtArgs> | null
    /**
     * Filter, which OAuthAccounts to fetch.
     */
    where?: OAuthAccountWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of OAuthAccounts to fetch.
     */
    orderBy?: OAuthAccountOrderByWithRelationInput | OAuthAccountOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing OAuthAccounts.
     */
    cursor?: OAuthAccountWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` OAuthAccounts from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` OAuthAccounts.
     */
    skip?: number
    distinct?: OAuthAccountScalarFieldEnum | OAuthAccountScalarFieldEnum[]
  }

  /**
   * OAuthAccount create
   */
  export type OAuthAccountCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OAuthAccount
     */
    select?: OAuthAccountSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OAuthAccount
     */
    omit?: OAuthAccountOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OAuthAccountInclude<ExtArgs> | null
    /**
     * The data needed to create a OAuthAccount.
     */
    data: XOR<OAuthAccountCreateInput, OAuthAccountUncheckedCreateInput>
  }

  /**
   * OAuthAccount createMany
   */
  export type OAuthAccountCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many OAuthAccounts.
     */
    data: OAuthAccountCreateManyInput | OAuthAccountCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * OAuthAccount createManyAndReturn
   */
  export type OAuthAccountCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OAuthAccount
     */
    select?: OAuthAccountSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the OAuthAccount
     */
    omit?: OAuthAccountOmit<ExtArgs> | null
    /**
     * The data used to create many OAuthAccounts.
     */
    data: OAuthAccountCreateManyInput | OAuthAccountCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OAuthAccountIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * OAuthAccount update
   */
  export type OAuthAccountUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OAuthAccount
     */
    select?: OAuthAccountSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OAuthAccount
     */
    omit?: OAuthAccountOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OAuthAccountInclude<ExtArgs> | null
    /**
     * The data needed to update a OAuthAccount.
     */
    data: XOR<OAuthAccountUpdateInput, OAuthAccountUncheckedUpdateInput>
    /**
     * Choose, which OAuthAccount to update.
     */
    where: OAuthAccountWhereUniqueInput
  }

  /**
   * OAuthAccount updateMany
   */
  export type OAuthAccountUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update OAuthAccounts.
     */
    data: XOR<OAuthAccountUpdateManyMutationInput, OAuthAccountUncheckedUpdateManyInput>
    /**
     * Filter which OAuthAccounts to update
     */
    where?: OAuthAccountWhereInput
    /**
     * Limit how many OAuthAccounts to update.
     */
    limit?: number
  }

  /**
   * OAuthAccount updateManyAndReturn
   */
  export type OAuthAccountUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OAuthAccount
     */
    select?: OAuthAccountSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the OAuthAccount
     */
    omit?: OAuthAccountOmit<ExtArgs> | null
    /**
     * The data used to update OAuthAccounts.
     */
    data: XOR<OAuthAccountUpdateManyMutationInput, OAuthAccountUncheckedUpdateManyInput>
    /**
     * Filter which OAuthAccounts to update
     */
    where?: OAuthAccountWhereInput
    /**
     * Limit how many OAuthAccounts to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OAuthAccountIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * OAuthAccount upsert
   */
  export type OAuthAccountUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OAuthAccount
     */
    select?: OAuthAccountSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OAuthAccount
     */
    omit?: OAuthAccountOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OAuthAccountInclude<ExtArgs> | null
    /**
     * The filter to search for the OAuthAccount to update in case it exists.
     */
    where: OAuthAccountWhereUniqueInput
    /**
     * In case the OAuthAccount found by the `where` argument doesn't exist, create a new OAuthAccount with this data.
     */
    create: XOR<OAuthAccountCreateInput, OAuthAccountUncheckedCreateInput>
    /**
     * In case the OAuthAccount was found with the provided `where` argument, update it with this data.
     */
    update: XOR<OAuthAccountUpdateInput, OAuthAccountUncheckedUpdateInput>
  }

  /**
   * OAuthAccount delete
   */
  export type OAuthAccountDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OAuthAccount
     */
    select?: OAuthAccountSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OAuthAccount
     */
    omit?: OAuthAccountOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OAuthAccountInclude<ExtArgs> | null
    /**
     * Filter which OAuthAccount to delete.
     */
    where: OAuthAccountWhereUniqueInput
  }

  /**
   * OAuthAccount deleteMany
   */
  export type OAuthAccountDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which OAuthAccounts to delete
     */
    where?: OAuthAccountWhereInput
    /**
     * Limit how many OAuthAccounts to delete.
     */
    limit?: number
  }

  /**
   * OAuthAccount without action
   */
  export type OAuthAccountDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the OAuthAccount
     */
    select?: OAuthAccountSelect<ExtArgs> | null
    /**
     * Omit specific fields from the OAuthAccount
     */
    omit?: OAuthAccountOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: OAuthAccountInclude<ExtArgs> | null
  }


  /**
   * Model PasskeyCredential
   */

  export type AggregatePasskeyCredential = {
    _count: PasskeyCredentialCountAggregateOutputType | null
    _avg: PasskeyCredentialAvgAggregateOutputType | null
    _sum: PasskeyCredentialSumAggregateOutputType | null
    _min: PasskeyCredentialMinAggregateOutputType | null
    _max: PasskeyCredentialMaxAggregateOutputType | null
  }

  export type PasskeyCredentialAvgAggregateOutputType = {
    counter: number | null
  }

  export type PasskeyCredentialSumAggregateOutputType = {
    counter: number | null
  }

  export type PasskeyCredentialMinAggregateOutputType = {
    id: string | null
    userId: string | null
    credentialId: string | null
    publicKey: string | null
    counter: number | null
    deviceName: string | null
    createdAt: Date | null
  }

  export type PasskeyCredentialMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    credentialId: string | null
    publicKey: string | null
    counter: number | null
    deviceName: string | null
    createdAt: Date | null
  }

  export type PasskeyCredentialCountAggregateOutputType = {
    id: number
    userId: number
    credentialId: number
    publicKey: number
    counter: number
    deviceName: number
    createdAt: number
    _all: number
  }


  export type PasskeyCredentialAvgAggregateInputType = {
    counter?: true
  }

  export type PasskeyCredentialSumAggregateInputType = {
    counter?: true
  }

  export type PasskeyCredentialMinAggregateInputType = {
    id?: true
    userId?: true
    credentialId?: true
    publicKey?: true
    counter?: true
    deviceName?: true
    createdAt?: true
  }

  export type PasskeyCredentialMaxAggregateInputType = {
    id?: true
    userId?: true
    credentialId?: true
    publicKey?: true
    counter?: true
    deviceName?: true
    createdAt?: true
  }

  export type PasskeyCredentialCountAggregateInputType = {
    id?: true
    userId?: true
    credentialId?: true
    publicKey?: true
    counter?: true
    deviceName?: true
    createdAt?: true
    _all?: true
  }

  export type PasskeyCredentialAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PasskeyCredential to aggregate.
     */
    where?: PasskeyCredentialWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PasskeyCredentials to fetch.
     */
    orderBy?: PasskeyCredentialOrderByWithRelationInput | PasskeyCredentialOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: PasskeyCredentialWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PasskeyCredentials from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PasskeyCredentials.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned PasskeyCredentials
    **/
    _count?: true | PasskeyCredentialCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: PasskeyCredentialAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: PasskeyCredentialSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: PasskeyCredentialMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: PasskeyCredentialMaxAggregateInputType
  }

  export type GetPasskeyCredentialAggregateType<T extends PasskeyCredentialAggregateArgs> = {
        [P in keyof T & keyof AggregatePasskeyCredential]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregatePasskeyCredential[P]>
      : GetScalarType<T[P], AggregatePasskeyCredential[P]>
  }




  export type PasskeyCredentialGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PasskeyCredentialWhereInput
    orderBy?: PasskeyCredentialOrderByWithAggregationInput | PasskeyCredentialOrderByWithAggregationInput[]
    by: PasskeyCredentialScalarFieldEnum[] | PasskeyCredentialScalarFieldEnum
    having?: PasskeyCredentialScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: PasskeyCredentialCountAggregateInputType | true
    _avg?: PasskeyCredentialAvgAggregateInputType
    _sum?: PasskeyCredentialSumAggregateInputType
    _min?: PasskeyCredentialMinAggregateInputType
    _max?: PasskeyCredentialMaxAggregateInputType
  }

  export type PasskeyCredentialGroupByOutputType = {
    id: string
    userId: string
    credentialId: string
    publicKey: string
    counter: number
    deviceName: string | null
    createdAt: Date
    _count: PasskeyCredentialCountAggregateOutputType | null
    _avg: PasskeyCredentialAvgAggregateOutputType | null
    _sum: PasskeyCredentialSumAggregateOutputType | null
    _min: PasskeyCredentialMinAggregateOutputType | null
    _max: PasskeyCredentialMaxAggregateOutputType | null
  }

  type GetPasskeyCredentialGroupByPayload<T extends PasskeyCredentialGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<PasskeyCredentialGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof PasskeyCredentialGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], PasskeyCredentialGroupByOutputType[P]>
            : GetScalarType<T[P], PasskeyCredentialGroupByOutputType[P]>
        }
      >
    >


  export type PasskeyCredentialSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    credentialId?: boolean
    publicKey?: boolean
    counter?: boolean
    deviceName?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["passkeyCredential"]>

  export type PasskeyCredentialSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    credentialId?: boolean
    publicKey?: boolean
    counter?: boolean
    deviceName?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["passkeyCredential"]>

  export type PasskeyCredentialSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    credentialId?: boolean
    publicKey?: boolean
    counter?: boolean
    deviceName?: boolean
    createdAt?: boolean
    user?: boolean | UserDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["passkeyCredential"]>

  export type PasskeyCredentialSelectScalar = {
    id?: boolean
    userId?: boolean
    credentialId?: boolean
    publicKey?: boolean
    counter?: boolean
    deviceName?: boolean
    createdAt?: boolean
  }

  export type PasskeyCredentialOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "credentialId" | "publicKey" | "counter" | "deviceName" | "createdAt", ExtArgs["result"]["passkeyCredential"]>
  export type PasskeyCredentialInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type PasskeyCredentialIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }
  export type PasskeyCredentialIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | UserDefaultArgs<ExtArgs>
  }

  export type $PasskeyCredentialPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "PasskeyCredential"
    objects: {
      user: Prisma.$UserPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      credentialId: string
      publicKey: string
      counter: number
      deviceName: string | null
      createdAt: Date
    }, ExtArgs["result"]["passkeyCredential"]>
    composites: {}
  }

  type PasskeyCredentialGetPayload<S extends boolean | null | undefined | PasskeyCredentialDefaultArgs> = $Result.GetResult<Prisma.$PasskeyCredentialPayload, S>

  type PasskeyCredentialCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<PasskeyCredentialFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: PasskeyCredentialCountAggregateInputType | true
    }

  export interface PasskeyCredentialDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['PasskeyCredential'], meta: { name: 'PasskeyCredential' } }
    /**
     * Find zero or one PasskeyCredential that matches the filter.
     * @param {PasskeyCredentialFindUniqueArgs} args - Arguments to find a PasskeyCredential
     * @example
     * // Get one PasskeyCredential
     * const passkeyCredential = await prisma.passkeyCredential.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends PasskeyCredentialFindUniqueArgs>(args: SelectSubset<T, PasskeyCredentialFindUniqueArgs<ExtArgs>>): Prisma__PasskeyCredentialClient<$Result.GetResult<Prisma.$PasskeyCredentialPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one PasskeyCredential that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {PasskeyCredentialFindUniqueOrThrowArgs} args - Arguments to find a PasskeyCredential
     * @example
     * // Get one PasskeyCredential
     * const passkeyCredential = await prisma.passkeyCredential.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends PasskeyCredentialFindUniqueOrThrowArgs>(args: SelectSubset<T, PasskeyCredentialFindUniqueOrThrowArgs<ExtArgs>>): Prisma__PasskeyCredentialClient<$Result.GetResult<Prisma.$PasskeyCredentialPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PasskeyCredential that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasskeyCredentialFindFirstArgs} args - Arguments to find a PasskeyCredential
     * @example
     * // Get one PasskeyCredential
     * const passkeyCredential = await prisma.passkeyCredential.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends PasskeyCredentialFindFirstArgs>(args?: SelectSubset<T, PasskeyCredentialFindFirstArgs<ExtArgs>>): Prisma__PasskeyCredentialClient<$Result.GetResult<Prisma.$PasskeyCredentialPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PasskeyCredential that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasskeyCredentialFindFirstOrThrowArgs} args - Arguments to find a PasskeyCredential
     * @example
     * // Get one PasskeyCredential
     * const passkeyCredential = await prisma.passkeyCredential.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends PasskeyCredentialFindFirstOrThrowArgs>(args?: SelectSubset<T, PasskeyCredentialFindFirstOrThrowArgs<ExtArgs>>): Prisma__PasskeyCredentialClient<$Result.GetResult<Prisma.$PasskeyCredentialPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more PasskeyCredentials that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasskeyCredentialFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all PasskeyCredentials
     * const passkeyCredentials = await prisma.passkeyCredential.findMany()
     * 
     * // Get first 10 PasskeyCredentials
     * const passkeyCredentials = await prisma.passkeyCredential.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const passkeyCredentialWithIdOnly = await prisma.passkeyCredential.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends PasskeyCredentialFindManyArgs>(args?: SelectSubset<T, PasskeyCredentialFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PasskeyCredentialPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a PasskeyCredential.
     * @param {PasskeyCredentialCreateArgs} args - Arguments to create a PasskeyCredential.
     * @example
     * // Create one PasskeyCredential
     * const PasskeyCredential = await prisma.passkeyCredential.create({
     *   data: {
     *     // ... data to create a PasskeyCredential
     *   }
     * })
     * 
     */
    create<T extends PasskeyCredentialCreateArgs>(args: SelectSubset<T, PasskeyCredentialCreateArgs<ExtArgs>>): Prisma__PasskeyCredentialClient<$Result.GetResult<Prisma.$PasskeyCredentialPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many PasskeyCredentials.
     * @param {PasskeyCredentialCreateManyArgs} args - Arguments to create many PasskeyCredentials.
     * @example
     * // Create many PasskeyCredentials
     * const passkeyCredential = await prisma.passkeyCredential.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends PasskeyCredentialCreateManyArgs>(args?: SelectSubset<T, PasskeyCredentialCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many PasskeyCredentials and returns the data saved in the database.
     * @param {PasskeyCredentialCreateManyAndReturnArgs} args - Arguments to create many PasskeyCredentials.
     * @example
     * // Create many PasskeyCredentials
     * const passkeyCredential = await prisma.passkeyCredential.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many PasskeyCredentials and only return the `id`
     * const passkeyCredentialWithIdOnly = await prisma.passkeyCredential.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends PasskeyCredentialCreateManyAndReturnArgs>(args?: SelectSubset<T, PasskeyCredentialCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PasskeyCredentialPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a PasskeyCredential.
     * @param {PasskeyCredentialDeleteArgs} args - Arguments to delete one PasskeyCredential.
     * @example
     * // Delete one PasskeyCredential
     * const PasskeyCredential = await prisma.passkeyCredential.delete({
     *   where: {
     *     // ... filter to delete one PasskeyCredential
     *   }
     * })
     * 
     */
    delete<T extends PasskeyCredentialDeleteArgs>(args: SelectSubset<T, PasskeyCredentialDeleteArgs<ExtArgs>>): Prisma__PasskeyCredentialClient<$Result.GetResult<Prisma.$PasskeyCredentialPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one PasskeyCredential.
     * @param {PasskeyCredentialUpdateArgs} args - Arguments to update one PasskeyCredential.
     * @example
     * // Update one PasskeyCredential
     * const passkeyCredential = await prisma.passkeyCredential.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends PasskeyCredentialUpdateArgs>(args: SelectSubset<T, PasskeyCredentialUpdateArgs<ExtArgs>>): Prisma__PasskeyCredentialClient<$Result.GetResult<Prisma.$PasskeyCredentialPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more PasskeyCredentials.
     * @param {PasskeyCredentialDeleteManyArgs} args - Arguments to filter PasskeyCredentials to delete.
     * @example
     * // Delete a few PasskeyCredentials
     * const { count } = await prisma.passkeyCredential.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends PasskeyCredentialDeleteManyArgs>(args?: SelectSubset<T, PasskeyCredentialDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PasskeyCredentials.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasskeyCredentialUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many PasskeyCredentials
     * const passkeyCredential = await prisma.passkeyCredential.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends PasskeyCredentialUpdateManyArgs>(args: SelectSubset<T, PasskeyCredentialUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PasskeyCredentials and returns the data updated in the database.
     * @param {PasskeyCredentialUpdateManyAndReturnArgs} args - Arguments to update many PasskeyCredentials.
     * @example
     * // Update many PasskeyCredentials
     * const passkeyCredential = await prisma.passkeyCredential.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more PasskeyCredentials and only return the `id`
     * const passkeyCredentialWithIdOnly = await prisma.passkeyCredential.updateManyAndReturn({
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
    updateManyAndReturn<T extends PasskeyCredentialUpdateManyAndReturnArgs>(args: SelectSubset<T, PasskeyCredentialUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PasskeyCredentialPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one PasskeyCredential.
     * @param {PasskeyCredentialUpsertArgs} args - Arguments to update or create a PasskeyCredential.
     * @example
     * // Update or create a PasskeyCredential
     * const passkeyCredential = await prisma.passkeyCredential.upsert({
     *   create: {
     *     // ... data to create a PasskeyCredential
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the PasskeyCredential we want to update
     *   }
     * })
     */
    upsert<T extends PasskeyCredentialUpsertArgs>(args: SelectSubset<T, PasskeyCredentialUpsertArgs<ExtArgs>>): Prisma__PasskeyCredentialClient<$Result.GetResult<Prisma.$PasskeyCredentialPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of PasskeyCredentials.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasskeyCredentialCountArgs} args - Arguments to filter PasskeyCredentials to count.
     * @example
     * // Count the number of PasskeyCredentials
     * const count = await prisma.passkeyCredential.count({
     *   where: {
     *     // ... the filter for the PasskeyCredentials we want to count
     *   }
     * })
    **/
    count<T extends PasskeyCredentialCountArgs>(
      args?: Subset<T, PasskeyCredentialCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], PasskeyCredentialCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a PasskeyCredential.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasskeyCredentialAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends PasskeyCredentialAggregateArgs>(args: Subset<T, PasskeyCredentialAggregateArgs>): Prisma.PrismaPromise<GetPasskeyCredentialAggregateType<T>>

    /**
     * Group by PasskeyCredential.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasskeyCredentialGroupByArgs} args - Group by arguments.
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
      T extends PasskeyCredentialGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: PasskeyCredentialGroupByArgs['orderBy'] }
        : { orderBy?: PasskeyCredentialGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, PasskeyCredentialGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetPasskeyCredentialGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the PasskeyCredential model
   */
  readonly fields: PasskeyCredentialFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for PasskeyCredential.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__PasskeyCredentialClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends UserDefaultArgs<ExtArgs> = {}>(args?: Subset<T, UserDefaultArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the PasskeyCredential model
   */
  interface PasskeyCredentialFieldRefs {
    readonly id: FieldRef<"PasskeyCredential", 'String'>
    readonly userId: FieldRef<"PasskeyCredential", 'String'>
    readonly credentialId: FieldRef<"PasskeyCredential", 'String'>
    readonly publicKey: FieldRef<"PasskeyCredential", 'String'>
    readonly counter: FieldRef<"PasskeyCredential", 'Int'>
    readonly deviceName: FieldRef<"PasskeyCredential", 'String'>
    readonly createdAt: FieldRef<"PasskeyCredential", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * PasskeyCredential findUnique
   */
  export type PasskeyCredentialFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyCredential
     */
    select?: PasskeyCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyCredential
     */
    omit?: PasskeyCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyCredentialInclude<ExtArgs> | null
    /**
     * Filter, which PasskeyCredential to fetch.
     */
    where: PasskeyCredentialWhereUniqueInput
  }

  /**
   * PasskeyCredential findUniqueOrThrow
   */
  export type PasskeyCredentialFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyCredential
     */
    select?: PasskeyCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyCredential
     */
    omit?: PasskeyCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyCredentialInclude<ExtArgs> | null
    /**
     * Filter, which PasskeyCredential to fetch.
     */
    where: PasskeyCredentialWhereUniqueInput
  }

  /**
   * PasskeyCredential findFirst
   */
  export type PasskeyCredentialFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyCredential
     */
    select?: PasskeyCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyCredential
     */
    omit?: PasskeyCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyCredentialInclude<ExtArgs> | null
    /**
     * Filter, which PasskeyCredential to fetch.
     */
    where?: PasskeyCredentialWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PasskeyCredentials to fetch.
     */
    orderBy?: PasskeyCredentialOrderByWithRelationInput | PasskeyCredentialOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PasskeyCredentials.
     */
    cursor?: PasskeyCredentialWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PasskeyCredentials from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PasskeyCredentials.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PasskeyCredentials.
     */
    distinct?: PasskeyCredentialScalarFieldEnum | PasskeyCredentialScalarFieldEnum[]
  }

  /**
   * PasskeyCredential findFirstOrThrow
   */
  export type PasskeyCredentialFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyCredential
     */
    select?: PasskeyCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyCredential
     */
    omit?: PasskeyCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyCredentialInclude<ExtArgs> | null
    /**
     * Filter, which PasskeyCredential to fetch.
     */
    where?: PasskeyCredentialWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PasskeyCredentials to fetch.
     */
    orderBy?: PasskeyCredentialOrderByWithRelationInput | PasskeyCredentialOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PasskeyCredentials.
     */
    cursor?: PasskeyCredentialWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PasskeyCredentials from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PasskeyCredentials.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PasskeyCredentials.
     */
    distinct?: PasskeyCredentialScalarFieldEnum | PasskeyCredentialScalarFieldEnum[]
  }

  /**
   * PasskeyCredential findMany
   */
  export type PasskeyCredentialFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyCredential
     */
    select?: PasskeyCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyCredential
     */
    omit?: PasskeyCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyCredentialInclude<ExtArgs> | null
    /**
     * Filter, which PasskeyCredentials to fetch.
     */
    where?: PasskeyCredentialWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PasskeyCredentials to fetch.
     */
    orderBy?: PasskeyCredentialOrderByWithRelationInput | PasskeyCredentialOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing PasskeyCredentials.
     */
    cursor?: PasskeyCredentialWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PasskeyCredentials from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PasskeyCredentials.
     */
    skip?: number
    distinct?: PasskeyCredentialScalarFieldEnum | PasskeyCredentialScalarFieldEnum[]
  }

  /**
   * PasskeyCredential create
   */
  export type PasskeyCredentialCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyCredential
     */
    select?: PasskeyCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyCredential
     */
    omit?: PasskeyCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyCredentialInclude<ExtArgs> | null
    /**
     * The data needed to create a PasskeyCredential.
     */
    data: XOR<PasskeyCredentialCreateInput, PasskeyCredentialUncheckedCreateInput>
  }

  /**
   * PasskeyCredential createMany
   */
  export type PasskeyCredentialCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many PasskeyCredentials.
     */
    data: PasskeyCredentialCreateManyInput | PasskeyCredentialCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * PasskeyCredential createManyAndReturn
   */
  export type PasskeyCredentialCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyCredential
     */
    select?: PasskeyCredentialSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyCredential
     */
    omit?: PasskeyCredentialOmit<ExtArgs> | null
    /**
     * The data used to create many PasskeyCredentials.
     */
    data: PasskeyCredentialCreateManyInput | PasskeyCredentialCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyCredentialIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * PasskeyCredential update
   */
  export type PasskeyCredentialUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyCredential
     */
    select?: PasskeyCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyCredential
     */
    omit?: PasskeyCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyCredentialInclude<ExtArgs> | null
    /**
     * The data needed to update a PasskeyCredential.
     */
    data: XOR<PasskeyCredentialUpdateInput, PasskeyCredentialUncheckedUpdateInput>
    /**
     * Choose, which PasskeyCredential to update.
     */
    where: PasskeyCredentialWhereUniqueInput
  }

  /**
   * PasskeyCredential updateMany
   */
  export type PasskeyCredentialUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update PasskeyCredentials.
     */
    data: XOR<PasskeyCredentialUpdateManyMutationInput, PasskeyCredentialUncheckedUpdateManyInput>
    /**
     * Filter which PasskeyCredentials to update
     */
    where?: PasskeyCredentialWhereInput
    /**
     * Limit how many PasskeyCredentials to update.
     */
    limit?: number
  }

  /**
   * PasskeyCredential updateManyAndReturn
   */
  export type PasskeyCredentialUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyCredential
     */
    select?: PasskeyCredentialSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyCredential
     */
    omit?: PasskeyCredentialOmit<ExtArgs> | null
    /**
     * The data used to update PasskeyCredentials.
     */
    data: XOR<PasskeyCredentialUpdateManyMutationInput, PasskeyCredentialUncheckedUpdateManyInput>
    /**
     * Filter which PasskeyCredentials to update
     */
    where?: PasskeyCredentialWhereInput
    /**
     * Limit how many PasskeyCredentials to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyCredentialIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * PasskeyCredential upsert
   */
  export type PasskeyCredentialUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyCredential
     */
    select?: PasskeyCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyCredential
     */
    omit?: PasskeyCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyCredentialInclude<ExtArgs> | null
    /**
     * The filter to search for the PasskeyCredential to update in case it exists.
     */
    where: PasskeyCredentialWhereUniqueInput
    /**
     * In case the PasskeyCredential found by the `where` argument doesn't exist, create a new PasskeyCredential with this data.
     */
    create: XOR<PasskeyCredentialCreateInput, PasskeyCredentialUncheckedCreateInput>
    /**
     * In case the PasskeyCredential was found with the provided `where` argument, update it with this data.
     */
    update: XOR<PasskeyCredentialUpdateInput, PasskeyCredentialUncheckedUpdateInput>
  }

  /**
   * PasskeyCredential delete
   */
  export type PasskeyCredentialDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyCredential
     */
    select?: PasskeyCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyCredential
     */
    omit?: PasskeyCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyCredentialInclude<ExtArgs> | null
    /**
     * Filter which PasskeyCredential to delete.
     */
    where: PasskeyCredentialWhereUniqueInput
  }

  /**
   * PasskeyCredential deleteMany
   */
  export type PasskeyCredentialDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PasskeyCredentials to delete
     */
    where?: PasskeyCredentialWhereInput
    /**
     * Limit how many PasskeyCredentials to delete.
     */
    limit?: number
  }

  /**
   * PasskeyCredential without action
   */
  export type PasskeyCredentialDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyCredential
     */
    select?: PasskeyCredentialSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyCredential
     */
    omit?: PasskeyCredentialOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyCredentialInclude<ExtArgs> | null
  }


  /**
   * Model PasskeyChallenge
   */

  export type AggregatePasskeyChallenge = {
    _count: PasskeyChallengeCountAggregateOutputType | null
    _min: PasskeyChallengeMinAggregateOutputType | null
    _max: PasskeyChallengeMaxAggregateOutputType | null
  }

  export type PasskeyChallengeMinAggregateOutputType = {
    id: string | null
    userId: string | null
    challenge: string | null
    type: string | null
    expiresAt: Date | null
    createdAt: Date | null
  }

  export type PasskeyChallengeMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    challenge: string | null
    type: string | null
    expiresAt: Date | null
    createdAt: Date | null
  }

  export type PasskeyChallengeCountAggregateOutputType = {
    id: number
    userId: number
    challenge: number
    type: number
    expiresAt: number
    createdAt: number
    _all: number
  }


  export type PasskeyChallengeMinAggregateInputType = {
    id?: true
    userId?: true
    challenge?: true
    type?: true
    expiresAt?: true
    createdAt?: true
  }

  export type PasskeyChallengeMaxAggregateInputType = {
    id?: true
    userId?: true
    challenge?: true
    type?: true
    expiresAt?: true
    createdAt?: true
  }

  export type PasskeyChallengeCountAggregateInputType = {
    id?: true
    userId?: true
    challenge?: true
    type?: true
    expiresAt?: true
    createdAt?: true
    _all?: true
  }

  export type PasskeyChallengeAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PasskeyChallenge to aggregate.
     */
    where?: PasskeyChallengeWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PasskeyChallenges to fetch.
     */
    orderBy?: PasskeyChallengeOrderByWithRelationInput | PasskeyChallengeOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: PasskeyChallengeWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PasskeyChallenges from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PasskeyChallenges.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned PasskeyChallenges
    **/
    _count?: true | PasskeyChallengeCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: PasskeyChallengeMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: PasskeyChallengeMaxAggregateInputType
  }

  export type GetPasskeyChallengeAggregateType<T extends PasskeyChallengeAggregateArgs> = {
        [P in keyof T & keyof AggregatePasskeyChallenge]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregatePasskeyChallenge[P]>
      : GetScalarType<T[P], AggregatePasskeyChallenge[P]>
  }




  export type PasskeyChallengeGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PasskeyChallengeWhereInput
    orderBy?: PasskeyChallengeOrderByWithAggregationInput | PasskeyChallengeOrderByWithAggregationInput[]
    by: PasskeyChallengeScalarFieldEnum[] | PasskeyChallengeScalarFieldEnum
    having?: PasskeyChallengeScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: PasskeyChallengeCountAggregateInputType | true
    _min?: PasskeyChallengeMinAggregateInputType
    _max?: PasskeyChallengeMaxAggregateInputType
  }

  export type PasskeyChallengeGroupByOutputType = {
    id: string
    userId: string | null
    challenge: string
    type: string
    expiresAt: Date
    createdAt: Date
    _count: PasskeyChallengeCountAggregateOutputType | null
    _min: PasskeyChallengeMinAggregateOutputType | null
    _max: PasskeyChallengeMaxAggregateOutputType | null
  }

  type GetPasskeyChallengeGroupByPayload<T extends PasskeyChallengeGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<PasskeyChallengeGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof PasskeyChallengeGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], PasskeyChallengeGroupByOutputType[P]>
            : GetScalarType<T[P], PasskeyChallengeGroupByOutputType[P]>
        }
      >
    >


  export type PasskeyChallengeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    challenge?: boolean
    type?: boolean
    expiresAt?: boolean
    createdAt?: boolean
    user?: boolean | PasskeyChallenge$userArgs<ExtArgs>
  }, ExtArgs["result"]["passkeyChallenge"]>

  export type PasskeyChallengeSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    challenge?: boolean
    type?: boolean
    expiresAt?: boolean
    createdAt?: boolean
    user?: boolean | PasskeyChallenge$userArgs<ExtArgs>
  }, ExtArgs["result"]["passkeyChallenge"]>

  export type PasskeyChallengeSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    challenge?: boolean
    type?: boolean
    expiresAt?: boolean
    createdAt?: boolean
    user?: boolean | PasskeyChallenge$userArgs<ExtArgs>
  }, ExtArgs["result"]["passkeyChallenge"]>

  export type PasskeyChallengeSelectScalar = {
    id?: boolean
    userId?: boolean
    challenge?: boolean
    type?: boolean
    expiresAt?: boolean
    createdAt?: boolean
  }

  export type PasskeyChallengeOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "challenge" | "type" | "expiresAt" | "createdAt", ExtArgs["result"]["passkeyChallenge"]>
  export type PasskeyChallengeInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | PasskeyChallenge$userArgs<ExtArgs>
  }
  export type PasskeyChallengeIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | PasskeyChallenge$userArgs<ExtArgs>
  }
  export type PasskeyChallengeIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | PasskeyChallenge$userArgs<ExtArgs>
  }

  export type $PasskeyChallengePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "PasskeyChallenge"
    objects: {
      user: Prisma.$UserPayload<ExtArgs> | null
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string | null
      challenge: string
      type: string
      expiresAt: Date
      createdAt: Date
    }, ExtArgs["result"]["passkeyChallenge"]>
    composites: {}
  }

  type PasskeyChallengeGetPayload<S extends boolean | null | undefined | PasskeyChallengeDefaultArgs> = $Result.GetResult<Prisma.$PasskeyChallengePayload, S>

  type PasskeyChallengeCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<PasskeyChallengeFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: PasskeyChallengeCountAggregateInputType | true
    }

  export interface PasskeyChallengeDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['PasskeyChallenge'], meta: { name: 'PasskeyChallenge' } }
    /**
     * Find zero or one PasskeyChallenge that matches the filter.
     * @param {PasskeyChallengeFindUniqueArgs} args - Arguments to find a PasskeyChallenge
     * @example
     * // Get one PasskeyChallenge
     * const passkeyChallenge = await prisma.passkeyChallenge.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends PasskeyChallengeFindUniqueArgs>(args: SelectSubset<T, PasskeyChallengeFindUniqueArgs<ExtArgs>>): Prisma__PasskeyChallengeClient<$Result.GetResult<Prisma.$PasskeyChallengePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one PasskeyChallenge that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {PasskeyChallengeFindUniqueOrThrowArgs} args - Arguments to find a PasskeyChallenge
     * @example
     * // Get one PasskeyChallenge
     * const passkeyChallenge = await prisma.passkeyChallenge.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends PasskeyChallengeFindUniqueOrThrowArgs>(args: SelectSubset<T, PasskeyChallengeFindUniqueOrThrowArgs<ExtArgs>>): Prisma__PasskeyChallengeClient<$Result.GetResult<Prisma.$PasskeyChallengePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PasskeyChallenge that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasskeyChallengeFindFirstArgs} args - Arguments to find a PasskeyChallenge
     * @example
     * // Get one PasskeyChallenge
     * const passkeyChallenge = await prisma.passkeyChallenge.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends PasskeyChallengeFindFirstArgs>(args?: SelectSubset<T, PasskeyChallengeFindFirstArgs<ExtArgs>>): Prisma__PasskeyChallengeClient<$Result.GetResult<Prisma.$PasskeyChallengePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PasskeyChallenge that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasskeyChallengeFindFirstOrThrowArgs} args - Arguments to find a PasskeyChallenge
     * @example
     * // Get one PasskeyChallenge
     * const passkeyChallenge = await prisma.passkeyChallenge.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends PasskeyChallengeFindFirstOrThrowArgs>(args?: SelectSubset<T, PasskeyChallengeFindFirstOrThrowArgs<ExtArgs>>): Prisma__PasskeyChallengeClient<$Result.GetResult<Prisma.$PasskeyChallengePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more PasskeyChallenges that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasskeyChallengeFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all PasskeyChallenges
     * const passkeyChallenges = await prisma.passkeyChallenge.findMany()
     * 
     * // Get first 10 PasskeyChallenges
     * const passkeyChallenges = await prisma.passkeyChallenge.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const passkeyChallengeWithIdOnly = await prisma.passkeyChallenge.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends PasskeyChallengeFindManyArgs>(args?: SelectSubset<T, PasskeyChallengeFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PasskeyChallengePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a PasskeyChallenge.
     * @param {PasskeyChallengeCreateArgs} args - Arguments to create a PasskeyChallenge.
     * @example
     * // Create one PasskeyChallenge
     * const PasskeyChallenge = await prisma.passkeyChallenge.create({
     *   data: {
     *     // ... data to create a PasskeyChallenge
     *   }
     * })
     * 
     */
    create<T extends PasskeyChallengeCreateArgs>(args: SelectSubset<T, PasskeyChallengeCreateArgs<ExtArgs>>): Prisma__PasskeyChallengeClient<$Result.GetResult<Prisma.$PasskeyChallengePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many PasskeyChallenges.
     * @param {PasskeyChallengeCreateManyArgs} args - Arguments to create many PasskeyChallenges.
     * @example
     * // Create many PasskeyChallenges
     * const passkeyChallenge = await prisma.passkeyChallenge.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends PasskeyChallengeCreateManyArgs>(args?: SelectSubset<T, PasskeyChallengeCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many PasskeyChallenges and returns the data saved in the database.
     * @param {PasskeyChallengeCreateManyAndReturnArgs} args - Arguments to create many PasskeyChallenges.
     * @example
     * // Create many PasskeyChallenges
     * const passkeyChallenge = await prisma.passkeyChallenge.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many PasskeyChallenges and only return the `id`
     * const passkeyChallengeWithIdOnly = await prisma.passkeyChallenge.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends PasskeyChallengeCreateManyAndReturnArgs>(args?: SelectSubset<T, PasskeyChallengeCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PasskeyChallengePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a PasskeyChallenge.
     * @param {PasskeyChallengeDeleteArgs} args - Arguments to delete one PasskeyChallenge.
     * @example
     * // Delete one PasskeyChallenge
     * const PasskeyChallenge = await prisma.passkeyChallenge.delete({
     *   where: {
     *     // ... filter to delete one PasskeyChallenge
     *   }
     * })
     * 
     */
    delete<T extends PasskeyChallengeDeleteArgs>(args: SelectSubset<T, PasskeyChallengeDeleteArgs<ExtArgs>>): Prisma__PasskeyChallengeClient<$Result.GetResult<Prisma.$PasskeyChallengePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one PasskeyChallenge.
     * @param {PasskeyChallengeUpdateArgs} args - Arguments to update one PasskeyChallenge.
     * @example
     * // Update one PasskeyChallenge
     * const passkeyChallenge = await prisma.passkeyChallenge.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends PasskeyChallengeUpdateArgs>(args: SelectSubset<T, PasskeyChallengeUpdateArgs<ExtArgs>>): Prisma__PasskeyChallengeClient<$Result.GetResult<Prisma.$PasskeyChallengePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more PasskeyChallenges.
     * @param {PasskeyChallengeDeleteManyArgs} args - Arguments to filter PasskeyChallenges to delete.
     * @example
     * // Delete a few PasskeyChallenges
     * const { count } = await prisma.passkeyChallenge.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends PasskeyChallengeDeleteManyArgs>(args?: SelectSubset<T, PasskeyChallengeDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PasskeyChallenges.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasskeyChallengeUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many PasskeyChallenges
     * const passkeyChallenge = await prisma.passkeyChallenge.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends PasskeyChallengeUpdateManyArgs>(args: SelectSubset<T, PasskeyChallengeUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PasskeyChallenges and returns the data updated in the database.
     * @param {PasskeyChallengeUpdateManyAndReturnArgs} args - Arguments to update many PasskeyChallenges.
     * @example
     * // Update many PasskeyChallenges
     * const passkeyChallenge = await prisma.passkeyChallenge.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more PasskeyChallenges and only return the `id`
     * const passkeyChallengeWithIdOnly = await prisma.passkeyChallenge.updateManyAndReturn({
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
    updateManyAndReturn<T extends PasskeyChallengeUpdateManyAndReturnArgs>(args: SelectSubset<T, PasskeyChallengeUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PasskeyChallengePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one PasskeyChallenge.
     * @param {PasskeyChallengeUpsertArgs} args - Arguments to update or create a PasskeyChallenge.
     * @example
     * // Update or create a PasskeyChallenge
     * const passkeyChallenge = await prisma.passkeyChallenge.upsert({
     *   create: {
     *     // ... data to create a PasskeyChallenge
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the PasskeyChallenge we want to update
     *   }
     * })
     */
    upsert<T extends PasskeyChallengeUpsertArgs>(args: SelectSubset<T, PasskeyChallengeUpsertArgs<ExtArgs>>): Prisma__PasskeyChallengeClient<$Result.GetResult<Prisma.$PasskeyChallengePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of PasskeyChallenges.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasskeyChallengeCountArgs} args - Arguments to filter PasskeyChallenges to count.
     * @example
     * // Count the number of PasskeyChallenges
     * const count = await prisma.passkeyChallenge.count({
     *   where: {
     *     // ... the filter for the PasskeyChallenges we want to count
     *   }
     * })
    **/
    count<T extends PasskeyChallengeCountArgs>(
      args?: Subset<T, PasskeyChallengeCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], PasskeyChallengeCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a PasskeyChallenge.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasskeyChallengeAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends PasskeyChallengeAggregateArgs>(args: Subset<T, PasskeyChallengeAggregateArgs>): Prisma.PrismaPromise<GetPasskeyChallengeAggregateType<T>>

    /**
     * Group by PasskeyChallenge.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PasskeyChallengeGroupByArgs} args - Group by arguments.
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
      T extends PasskeyChallengeGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: PasskeyChallengeGroupByArgs['orderBy'] }
        : { orderBy?: PasskeyChallengeGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, PasskeyChallengeGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetPasskeyChallengeGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the PasskeyChallenge model
   */
  readonly fields: PasskeyChallengeFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for PasskeyChallenge.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__PasskeyChallengeClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends PasskeyChallenge$userArgs<ExtArgs> = {}>(args?: Subset<T, PasskeyChallenge$userArgs<ExtArgs>>): Prisma__UserClient<$Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the PasskeyChallenge model
   */
  interface PasskeyChallengeFieldRefs {
    readonly id: FieldRef<"PasskeyChallenge", 'String'>
    readonly userId: FieldRef<"PasskeyChallenge", 'String'>
    readonly challenge: FieldRef<"PasskeyChallenge", 'String'>
    readonly type: FieldRef<"PasskeyChallenge", 'String'>
    readonly expiresAt: FieldRef<"PasskeyChallenge", 'DateTime'>
    readonly createdAt: FieldRef<"PasskeyChallenge", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * PasskeyChallenge findUnique
   */
  export type PasskeyChallengeFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyChallenge
     */
    select?: PasskeyChallengeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyChallenge
     */
    omit?: PasskeyChallengeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyChallengeInclude<ExtArgs> | null
    /**
     * Filter, which PasskeyChallenge to fetch.
     */
    where: PasskeyChallengeWhereUniqueInput
  }

  /**
   * PasskeyChallenge findUniqueOrThrow
   */
  export type PasskeyChallengeFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyChallenge
     */
    select?: PasskeyChallengeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyChallenge
     */
    omit?: PasskeyChallengeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyChallengeInclude<ExtArgs> | null
    /**
     * Filter, which PasskeyChallenge to fetch.
     */
    where: PasskeyChallengeWhereUniqueInput
  }

  /**
   * PasskeyChallenge findFirst
   */
  export type PasskeyChallengeFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyChallenge
     */
    select?: PasskeyChallengeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyChallenge
     */
    omit?: PasskeyChallengeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyChallengeInclude<ExtArgs> | null
    /**
     * Filter, which PasskeyChallenge to fetch.
     */
    where?: PasskeyChallengeWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PasskeyChallenges to fetch.
     */
    orderBy?: PasskeyChallengeOrderByWithRelationInput | PasskeyChallengeOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PasskeyChallenges.
     */
    cursor?: PasskeyChallengeWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PasskeyChallenges from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PasskeyChallenges.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PasskeyChallenges.
     */
    distinct?: PasskeyChallengeScalarFieldEnum | PasskeyChallengeScalarFieldEnum[]
  }

  /**
   * PasskeyChallenge findFirstOrThrow
   */
  export type PasskeyChallengeFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyChallenge
     */
    select?: PasskeyChallengeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyChallenge
     */
    omit?: PasskeyChallengeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyChallengeInclude<ExtArgs> | null
    /**
     * Filter, which PasskeyChallenge to fetch.
     */
    where?: PasskeyChallengeWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PasskeyChallenges to fetch.
     */
    orderBy?: PasskeyChallengeOrderByWithRelationInput | PasskeyChallengeOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PasskeyChallenges.
     */
    cursor?: PasskeyChallengeWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PasskeyChallenges from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PasskeyChallenges.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PasskeyChallenges.
     */
    distinct?: PasskeyChallengeScalarFieldEnum | PasskeyChallengeScalarFieldEnum[]
  }

  /**
   * PasskeyChallenge findMany
   */
  export type PasskeyChallengeFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyChallenge
     */
    select?: PasskeyChallengeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyChallenge
     */
    omit?: PasskeyChallengeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyChallengeInclude<ExtArgs> | null
    /**
     * Filter, which PasskeyChallenges to fetch.
     */
    where?: PasskeyChallengeWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PasskeyChallenges to fetch.
     */
    orderBy?: PasskeyChallengeOrderByWithRelationInput | PasskeyChallengeOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing PasskeyChallenges.
     */
    cursor?: PasskeyChallengeWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PasskeyChallenges from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PasskeyChallenges.
     */
    skip?: number
    distinct?: PasskeyChallengeScalarFieldEnum | PasskeyChallengeScalarFieldEnum[]
  }

  /**
   * PasskeyChallenge create
   */
  export type PasskeyChallengeCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyChallenge
     */
    select?: PasskeyChallengeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyChallenge
     */
    omit?: PasskeyChallengeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyChallengeInclude<ExtArgs> | null
    /**
     * The data needed to create a PasskeyChallenge.
     */
    data: XOR<PasskeyChallengeCreateInput, PasskeyChallengeUncheckedCreateInput>
  }

  /**
   * PasskeyChallenge createMany
   */
  export type PasskeyChallengeCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many PasskeyChallenges.
     */
    data: PasskeyChallengeCreateManyInput | PasskeyChallengeCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * PasskeyChallenge createManyAndReturn
   */
  export type PasskeyChallengeCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyChallenge
     */
    select?: PasskeyChallengeSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyChallenge
     */
    omit?: PasskeyChallengeOmit<ExtArgs> | null
    /**
     * The data used to create many PasskeyChallenges.
     */
    data: PasskeyChallengeCreateManyInput | PasskeyChallengeCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyChallengeIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * PasskeyChallenge update
   */
  export type PasskeyChallengeUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyChallenge
     */
    select?: PasskeyChallengeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyChallenge
     */
    omit?: PasskeyChallengeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyChallengeInclude<ExtArgs> | null
    /**
     * The data needed to update a PasskeyChallenge.
     */
    data: XOR<PasskeyChallengeUpdateInput, PasskeyChallengeUncheckedUpdateInput>
    /**
     * Choose, which PasskeyChallenge to update.
     */
    where: PasskeyChallengeWhereUniqueInput
  }

  /**
   * PasskeyChallenge updateMany
   */
  export type PasskeyChallengeUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update PasskeyChallenges.
     */
    data: XOR<PasskeyChallengeUpdateManyMutationInput, PasskeyChallengeUncheckedUpdateManyInput>
    /**
     * Filter which PasskeyChallenges to update
     */
    where?: PasskeyChallengeWhereInput
    /**
     * Limit how many PasskeyChallenges to update.
     */
    limit?: number
  }

  /**
   * PasskeyChallenge updateManyAndReturn
   */
  export type PasskeyChallengeUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyChallenge
     */
    select?: PasskeyChallengeSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyChallenge
     */
    omit?: PasskeyChallengeOmit<ExtArgs> | null
    /**
     * The data used to update PasskeyChallenges.
     */
    data: XOR<PasskeyChallengeUpdateManyMutationInput, PasskeyChallengeUncheckedUpdateManyInput>
    /**
     * Filter which PasskeyChallenges to update
     */
    where?: PasskeyChallengeWhereInput
    /**
     * Limit how many PasskeyChallenges to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyChallengeIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * PasskeyChallenge upsert
   */
  export type PasskeyChallengeUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyChallenge
     */
    select?: PasskeyChallengeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyChallenge
     */
    omit?: PasskeyChallengeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyChallengeInclude<ExtArgs> | null
    /**
     * The filter to search for the PasskeyChallenge to update in case it exists.
     */
    where: PasskeyChallengeWhereUniqueInput
    /**
     * In case the PasskeyChallenge found by the `where` argument doesn't exist, create a new PasskeyChallenge with this data.
     */
    create: XOR<PasskeyChallengeCreateInput, PasskeyChallengeUncheckedCreateInput>
    /**
     * In case the PasskeyChallenge was found with the provided `where` argument, update it with this data.
     */
    update: XOR<PasskeyChallengeUpdateInput, PasskeyChallengeUncheckedUpdateInput>
  }

  /**
   * PasskeyChallenge delete
   */
  export type PasskeyChallengeDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyChallenge
     */
    select?: PasskeyChallengeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyChallenge
     */
    omit?: PasskeyChallengeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyChallengeInclude<ExtArgs> | null
    /**
     * Filter which PasskeyChallenge to delete.
     */
    where: PasskeyChallengeWhereUniqueInput
  }

  /**
   * PasskeyChallenge deleteMany
   */
  export type PasskeyChallengeDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PasskeyChallenges to delete
     */
    where?: PasskeyChallengeWhereInput
    /**
     * Limit how many PasskeyChallenges to delete.
     */
    limit?: number
  }

  /**
   * PasskeyChallenge.user
   */
  export type PasskeyChallenge$userArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the User
     */
    select?: UserSelect<ExtArgs> | null
    /**
     * Omit specific fields from the User
     */
    omit?: UserOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: UserInclude<ExtArgs> | null
    where?: UserWhereInput
  }

  /**
   * PasskeyChallenge without action
   */
  export type PasskeyChallengeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PasskeyChallenge
     */
    select?: PasskeyChallengeSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PasskeyChallenge
     */
    omit?: PasskeyChallengeOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PasskeyChallengeInclude<ExtArgs> | null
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


  export const UserScalarFieldEnum: {
    id: 'id',
    username: 'username',
    accountType: 'accountType',
    name: 'name',
    email: 'email',
    emailVerified: 'emailVerified',
    dob: 'dob',
    birthDate: 'birthDate',
    passwordHash: 'passwordHash',
    googleId: 'googleId',
    expiresAt: 'expiresAt',
    lat: 'lat',
    lng: 'lng',
    locationUpdatedAt: 'locationUpdatedAt',
    showNearby: 'showNearby',
    showActivityStatus: 'showActivityStatus',
    lastActiveAt: 'lastActiveAt',
    status: 'status',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type UserScalarFieldEnum = (typeof UserScalarFieldEnum)[keyof typeof UserScalarFieldEnum]


  export const UsernameChangeScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    previousUsername: 'previousUsername',
    newUsername: 'newUsername',
    changedAt: 'changedAt'
  };

  export type UsernameChangeScalarFieldEnum = (typeof UsernameChangeScalarFieldEnum)[keyof typeof UsernameChangeScalarFieldEnum]


  export const EmailOtpScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    codeHash: 'codeHash',
    expiresAt: 'expiresAt',
    attempts: 'attempts',
    createdAt: 'createdAt'
  };

  export type EmailOtpScalarFieldEnum = (typeof EmailOtpScalarFieldEnum)[keyof typeof EmailOtpScalarFieldEnum]


  export const TotpCredentialScalarFieldEnum: {
    userId: 'userId',
    encryptedSecret: 'encryptedSecret',
    verifiedAt: 'verifiedAt',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type TotpCredentialScalarFieldEnum = (typeof TotpCredentialScalarFieldEnum)[keyof typeof TotpCredentialScalarFieldEnum]


  export const PasswordCredentialScalarFieldEnum: {
    userId: 'userId',
    passwordHash: 'passwordHash',
    updatedAt: 'updatedAt'
  };

  export type PasswordCredentialScalarFieldEnum = (typeof PasswordCredentialScalarFieldEnum)[keyof typeof PasswordCredentialScalarFieldEnum]


  export const SessionScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    refreshTokenHash: 'refreshTokenHash',
    familyId: 'familyId',
    lastActiveAt: 'lastActiveAt',
    userAgent: 'userAgent',
    ip: 'ip',
    expiresAt: 'expiresAt',
    revokedAt: 'revokedAt',
    createdAt: 'createdAt'
  };

  export type SessionScalarFieldEnum = (typeof SessionScalarFieldEnum)[keyof typeof SessionScalarFieldEnum]


  export const OutboxEventScalarFieldEnum: {
    id: 'id',
    topic: 'topic',
    aggregateId: 'aggregateId',
    payload: 'payload',
    createdAt: 'createdAt',
    publishedAt: 'publishedAt'
  };

  export type OutboxEventScalarFieldEnum = (typeof OutboxEventScalarFieldEnum)[keyof typeof OutboxEventScalarFieldEnum]


  export const OAuthAccountScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    provider: 'provider',
    providerAccountId: 'providerAccountId',
    email: 'email',
    createdAt: 'createdAt'
  };

  export type OAuthAccountScalarFieldEnum = (typeof OAuthAccountScalarFieldEnum)[keyof typeof OAuthAccountScalarFieldEnum]


  export const PasskeyCredentialScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    credentialId: 'credentialId',
    publicKey: 'publicKey',
    counter: 'counter',
    deviceName: 'deviceName',
    createdAt: 'createdAt'
  };

  export type PasskeyCredentialScalarFieldEnum = (typeof PasskeyCredentialScalarFieldEnum)[keyof typeof PasskeyCredentialScalarFieldEnum]


  export const PasskeyChallengeScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    challenge: 'challenge',
    type: 'type',
    expiresAt: 'expiresAt',
    createdAt: 'createdAt'
  };

  export type PasskeyChallengeScalarFieldEnum = (typeof PasskeyChallengeScalarFieldEnum)[keyof typeof PasskeyChallengeScalarFieldEnum]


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
   * Reference to a field of type 'AccountType'
   */
  export type EnumAccountTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'AccountType'>
    


  /**
   * Reference to a field of type 'AccountType[]'
   */
  export type ListEnumAccountTypeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'AccountType[]'>
    


  /**
   * Reference to a field of type 'Boolean'
   */
  export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>
    


  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'DateTime[]'
   */
  export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>
    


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


  export type UserWhereInput = {
    AND?: UserWhereInput | UserWhereInput[]
    OR?: UserWhereInput[]
    NOT?: UserWhereInput | UserWhereInput[]
    id?: UuidFilter<"User"> | string
    username?: StringFilter<"User"> | string
    accountType?: EnumAccountTypeFilter<"User"> | $Enums.AccountType
    name?: StringNullableFilter<"User"> | string | null
    email?: StringNullableFilter<"User"> | string | null
    emailVerified?: BoolFilter<"User"> | boolean
    dob?: DateTimeNullableFilter<"User"> | Date | string | null
    birthDate?: DateTimeNullableFilter<"User"> | Date | string | null
    passwordHash?: StringNullableFilter<"User"> | string | null
    googleId?: StringNullableFilter<"User"> | string | null
    expiresAt?: DateTimeNullableFilter<"User"> | Date | string | null
    lat?: FloatNullableFilter<"User"> | number | null
    lng?: FloatNullableFilter<"User"> | number | null
    locationUpdatedAt?: DateTimeNullableFilter<"User"> | Date | string | null
    showNearby?: BoolFilter<"User"> | boolean
    showActivityStatus?: BoolFilter<"User"> | boolean
    lastActiveAt?: DateTimeNullableFilter<"User"> | Date | string | null
    status?: StringFilter<"User"> | string
    createdAt?: DateTimeFilter<"User"> | Date | string
    updatedAt?: DateTimeFilter<"User"> | Date | string
    passwordCredential?: XOR<PasswordCredentialNullableScalarRelationFilter, PasswordCredentialWhereInput> | null
    sessions?: SessionListRelationFilter
    totpCredential?: XOR<TotpCredentialNullableScalarRelationFilter, TotpCredentialWhereInput> | null
    oauthAccounts?: OAuthAccountListRelationFilter
    passkeyCredentials?: PasskeyCredentialListRelationFilter
    passkeyChallenges?: PasskeyChallengeListRelationFilter
    emailOtps?: EmailOtpListRelationFilter
    usernameChanges?: UsernameChangeListRelationFilter
  }

  export type UserOrderByWithRelationInput = {
    id?: SortOrder
    username?: SortOrder
    accountType?: SortOrder
    name?: SortOrderInput | SortOrder
    email?: SortOrderInput | SortOrder
    emailVerified?: SortOrder
    dob?: SortOrderInput | SortOrder
    birthDate?: SortOrderInput | SortOrder
    passwordHash?: SortOrderInput | SortOrder
    googleId?: SortOrderInput | SortOrder
    expiresAt?: SortOrderInput | SortOrder
    lat?: SortOrderInput | SortOrder
    lng?: SortOrderInput | SortOrder
    locationUpdatedAt?: SortOrderInput | SortOrder
    showNearby?: SortOrder
    showActivityStatus?: SortOrder
    lastActiveAt?: SortOrderInput | SortOrder
    status?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    passwordCredential?: PasswordCredentialOrderByWithRelationInput
    sessions?: SessionOrderByRelationAggregateInput
    totpCredential?: TotpCredentialOrderByWithRelationInput
    oauthAccounts?: OAuthAccountOrderByRelationAggregateInput
    passkeyCredentials?: PasskeyCredentialOrderByRelationAggregateInput
    passkeyChallenges?: PasskeyChallengeOrderByRelationAggregateInput
    emailOtps?: EmailOtpOrderByRelationAggregateInput
    usernameChanges?: UsernameChangeOrderByRelationAggregateInput
  }

  export type UserWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    username?: string
    email?: string
    googleId?: string
    AND?: UserWhereInput | UserWhereInput[]
    OR?: UserWhereInput[]
    NOT?: UserWhereInput | UserWhereInput[]
    accountType?: EnumAccountTypeFilter<"User"> | $Enums.AccountType
    name?: StringNullableFilter<"User"> | string | null
    emailVerified?: BoolFilter<"User"> | boolean
    dob?: DateTimeNullableFilter<"User"> | Date | string | null
    birthDate?: DateTimeNullableFilter<"User"> | Date | string | null
    passwordHash?: StringNullableFilter<"User"> | string | null
    expiresAt?: DateTimeNullableFilter<"User"> | Date | string | null
    lat?: FloatNullableFilter<"User"> | number | null
    lng?: FloatNullableFilter<"User"> | number | null
    locationUpdatedAt?: DateTimeNullableFilter<"User"> | Date | string | null
    showNearby?: BoolFilter<"User"> | boolean
    showActivityStatus?: BoolFilter<"User"> | boolean
    lastActiveAt?: DateTimeNullableFilter<"User"> | Date | string | null
    status?: StringFilter<"User"> | string
    createdAt?: DateTimeFilter<"User"> | Date | string
    updatedAt?: DateTimeFilter<"User"> | Date | string
    passwordCredential?: XOR<PasswordCredentialNullableScalarRelationFilter, PasswordCredentialWhereInput> | null
    sessions?: SessionListRelationFilter
    totpCredential?: XOR<TotpCredentialNullableScalarRelationFilter, TotpCredentialWhereInput> | null
    oauthAccounts?: OAuthAccountListRelationFilter
    passkeyCredentials?: PasskeyCredentialListRelationFilter
    passkeyChallenges?: PasskeyChallengeListRelationFilter
    emailOtps?: EmailOtpListRelationFilter
    usernameChanges?: UsernameChangeListRelationFilter
  }, "id" | "username" | "email" | "googleId">

  export type UserOrderByWithAggregationInput = {
    id?: SortOrder
    username?: SortOrder
    accountType?: SortOrder
    name?: SortOrderInput | SortOrder
    email?: SortOrderInput | SortOrder
    emailVerified?: SortOrder
    dob?: SortOrderInput | SortOrder
    birthDate?: SortOrderInput | SortOrder
    passwordHash?: SortOrderInput | SortOrder
    googleId?: SortOrderInput | SortOrder
    expiresAt?: SortOrderInput | SortOrder
    lat?: SortOrderInput | SortOrder
    lng?: SortOrderInput | SortOrder
    locationUpdatedAt?: SortOrderInput | SortOrder
    showNearby?: SortOrder
    showActivityStatus?: SortOrder
    lastActiveAt?: SortOrderInput | SortOrder
    status?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: UserCountOrderByAggregateInput
    _avg?: UserAvgOrderByAggregateInput
    _max?: UserMaxOrderByAggregateInput
    _min?: UserMinOrderByAggregateInput
    _sum?: UserSumOrderByAggregateInput
  }

  export type UserScalarWhereWithAggregatesInput = {
    AND?: UserScalarWhereWithAggregatesInput | UserScalarWhereWithAggregatesInput[]
    OR?: UserScalarWhereWithAggregatesInput[]
    NOT?: UserScalarWhereWithAggregatesInput | UserScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"User"> | string
    username?: StringWithAggregatesFilter<"User"> | string
    accountType?: EnumAccountTypeWithAggregatesFilter<"User"> | $Enums.AccountType
    name?: StringNullableWithAggregatesFilter<"User"> | string | null
    email?: StringNullableWithAggregatesFilter<"User"> | string | null
    emailVerified?: BoolWithAggregatesFilter<"User"> | boolean
    dob?: DateTimeNullableWithAggregatesFilter<"User"> | Date | string | null
    birthDate?: DateTimeNullableWithAggregatesFilter<"User"> | Date | string | null
    passwordHash?: StringNullableWithAggregatesFilter<"User"> | string | null
    googleId?: StringNullableWithAggregatesFilter<"User"> | string | null
    expiresAt?: DateTimeNullableWithAggregatesFilter<"User"> | Date | string | null
    lat?: FloatNullableWithAggregatesFilter<"User"> | number | null
    lng?: FloatNullableWithAggregatesFilter<"User"> | number | null
    locationUpdatedAt?: DateTimeNullableWithAggregatesFilter<"User"> | Date | string | null
    showNearby?: BoolWithAggregatesFilter<"User"> | boolean
    showActivityStatus?: BoolWithAggregatesFilter<"User"> | boolean
    lastActiveAt?: DateTimeNullableWithAggregatesFilter<"User"> | Date | string | null
    status?: StringWithAggregatesFilter<"User"> | string
    createdAt?: DateTimeWithAggregatesFilter<"User"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"User"> | Date | string
  }

  export type UsernameChangeWhereInput = {
    AND?: UsernameChangeWhereInput | UsernameChangeWhereInput[]
    OR?: UsernameChangeWhereInput[]
    NOT?: UsernameChangeWhereInput | UsernameChangeWhereInput[]
    id?: UuidFilter<"UsernameChange"> | string
    userId?: UuidFilter<"UsernameChange"> | string
    previousUsername?: StringFilter<"UsernameChange"> | string
    newUsername?: StringFilter<"UsernameChange"> | string
    changedAt?: DateTimeFilter<"UsernameChange"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type UsernameChangeOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    previousUsername?: SortOrder
    newUsername?: SortOrder
    changedAt?: SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type UsernameChangeWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: UsernameChangeWhereInput | UsernameChangeWhereInput[]
    OR?: UsernameChangeWhereInput[]
    NOT?: UsernameChangeWhereInput | UsernameChangeWhereInput[]
    userId?: UuidFilter<"UsernameChange"> | string
    previousUsername?: StringFilter<"UsernameChange"> | string
    newUsername?: StringFilter<"UsernameChange"> | string
    changedAt?: DateTimeFilter<"UsernameChange"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id">

  export type UsernameChangeOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    previousUsername?: SortOrder
    newUsername?: SortOrder
    changedAt?: SortOrder
    _count?: UsernameChangeCountOrderByAggregateInput
    _max?: UsernameChangeMaxOrderByAggregateInput
    _min?: UsernameChangeMinOrderByAggregateInput
  }

  export type UsernameChangeScalarWhereWithAggregatesInput = {
    AND?: UsernameChangeScalarWhereWithAggregatesInput | UsernameChangeScalarWhereWithAggregatesInput[]
    OR?: UsernameChangeScalarWhereWithAggregatesInput[]
    NOT?: UsernameChangeScalarWhereWithAggregatesInput | UsernameChangeScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"UsernameChange"> | string
    userId?: UuidWithAggregatesFilter<"UsernameChange"> | string
    previousUsername?: StringWithAggregatesFilter<"UsernameChange"> | string
    newUsername?: StringWithAggregatesFilter<"UsernameChange"> | string
    changedAt?: DateTimeWithAggregatesFilter<"UsernameChange"> | Date | string
  }

  export type EmailOtpWhereInput = {
    AND?: EmailOtpWhereInput | EmailOtpWhereInput[]
    OR?: EmailOtpWhereInput[]
    NOT?: EmailOtpWhereInput | EmailOtpWhereInput[]
    id?: UuidFilter<"EmailOtp"> | string
    userId?: UuidFilter<"EmailOtp"> | string
    codeHash?: StringFilter<"EmailOtp"> | string
    expiresAt?: DateTimeFilter<"EmailOtp"> | Date | string
    attempts?: IntFilter<"EmailOtp"> | number
    createdAt?: DateTimeFilter<"EmailOtp"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type EmailOtpOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    codeHash?: SortOrder
    expiresAt?: SortOrder
    attempts?: SortOrder
    createdAt?: SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type EmailOtpWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: EmailOtpWhereInput | EmailOtpWhereInput[]
    OR?: EmailOtpWhereInput[]
    NOT?: EmailOtpWhereInput | EmailOtpWhereInput[]
    userId?: UuidFilter<"EmailOtp"> | string
    codeHash?: StringFilter<"EmailOtp"> | string
    expiresAt?: DateTimeFilter<"EmailOtp"> | Date | string
    attempts?: IntFilter<"EmailOtp"> | number
    createdAt?: DateTimeFilter<"EmailOtp"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id">

  export type EmailOtpOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    codeHash?: SortOrder
    expiresAt?: SortOrder
    attempts?: SortOrder
    createdAt?: SortOrder
    _count?: EmailOtpCountOrderByAggregateInput
    _avg?: EmailOtpAvgOrderByAggregateInput
    _max?: EmailOtpMaxOrderByAggregateInput
    _min?: EmailOtpMinOrderByAggregateInput
    _sum?: EmailOtpSumOrderByAggregateInput
  }

  export type EmailOtpScalarWhereWithAggregatesInput = {
    AND?: EmailOtpScalarWhereWithAggregatesInput | EmailOtpScalarWhereWithAggregatesInput[]
    OR?: EmailOtpScalarWhereWithAggregatesInput[]
    NOT?: EmailOtpScalarWhereWithAggregatesInput | EmailOtpScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"EmailOtp"> | string
    userId?: UuidWithAggregatesFilter<"EmailOtp"> | string
    codeHash?: StringWithAggregatesFilter<"EmailOtp"> | string
    expiresAt?: DateTimeWithAggregatesFilter<"EmailOtp"> | Date | string
    attempts?: IntWithAggregatesFilter<"EmailOtp"> | number
    createdAt?: DateTimeWithAggregatesFilter<"EmailOtp"> | Date | string
  }

  export type TotpCredentialWhereInput = {
    AND?: TotpCredentialWhereInput | TotpCredentialWhereInput[]
    OR?: TotpCredentialWhereInput[]
    NOT?: TotpCredentialWhereInput | TotpCredentialWhereInput[]
    userId?: UuidFilter<"TotpCredential"> | string
    encryptedSecret?: StringFilter<"TotpCredential"> | string
    verifiedAt?: DateTimeNullableFilter<"TotpCredential"> | Date | string | null
    createdAt?: DateTimeFilter<"TotpCredential"> | Date | string
    updatedAt?: DateTimeFilter<"TotpCredential"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type TotpCredentialOrderByWithRelationInput = {
    userId?: SortOrder
    encryptedSecret?: SortOrder
    verifiedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type TotpCredentialWhereUniqueInput = Prisma.AtLeast<{
    userId?: string
    AND?: TotpCredentialWhereInput | TotpCredentialWhereInput[]
    OR?: TotpCredentialWhereInput[]
    NOT?: TotpCredentialWhereInput | TotpCredentialWhereInput[]
    encryptedSecret?: StringFilter<"TotpCredential"> | string
    verifiedAt?: DateTimeNullableFilter<"TotpCredential"> | Date | string | null
    createdAt?: DateTimeFilter<"TotpCredential"> | Date | string
    updatedAt?: DateTimeFilter<"TotpCredential"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "userId">

  export type TotpCredentialOrderByWithAggregationInput = {
    userId?: SortOrder
    encryptedSecret?: SortOrder
    verifiedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: TotpCredentialCountOrderByAggregateInput
    _max?: TotpCredentialMaxOrderByAggregateInput
    _min?: TotpCredentialMinOrderByAggregateInput
  }

  export type TotpCredentialScalarWhereWithAggregatesInput = {
    AND?: TotpCredentialScalarWhereWithAggregatesInput | TotpCredentialScalarWhereWithAggregatesInput[]
    OR?: TotpCredentialScalarWhereWithAggregatesInput[]
    NOT?: TotpCredentialScalarWhereWithAggregatesInput | TotpCredentialScalarWhereWithAggregatesInput[]
    userId?: UuidWithAggregatesFilter<"TotpCredential"> | string
    encryptedSecret?: StringWithAggregatesFilter<"TotpCredential"> | string
    verifiedAt?: DateTimeNullableWithAggregatesFilter<"TotpCredential"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"TotpCredential"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"TotpCredential"> | Date | string
  }

  export type PasswordCredentialWhereInput = {
    AND?: PasswordCredentialWhereInput | PasswordCredentialWhereInput[]
    OR?: PasswordCredentialWhereInput[]
    NOT?: PasswordCredentialWhereInput | PasswordCredentialWhereInput[]
    userId?: UuidFilter<"PasswordCredential"> | string
    passwordHash?: StringFilter<"PasswordCredential"> | string
    updatedAt?: DateTimeFilter<"PasswordCredential"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type PasswordCredentialOrderByWithRelationInput = {
    userId?: SortOrder
    passwordHash?: SortOrder
    updatedAt?: SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type PasswordCredentialWhereUniqueInput = Prisma.AtLeast<{
    userId?: string
    AND?: PasswordCredentialWhereInput | PasswordCredentialWhereInput[]
    OR?: PasswordCredentialWhereInput[]
    NOT?: PasswordCredentialWhereInput | PasswordCredentialWhereInput[]
    passwordHash?: StringFilter<"PasswordCredential"> | string
    updatedAt?: DateTimeFilter<"PasswordCredential"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "userId">

  export type PasswordCredentialOrderByWithAggregationInput = {
    userId?: SortOrder
    passwordHash?: SortOrder
    updatedAt?: SortOrder
    _count?: PasswordCredentialCountOrderByAggregateInput
    _max?: PasswordCredentialMaxOrderByAggregateInput
    _min?: PasswordCredentialMinOrderByAggregateInput
  }

  export type PasswordCredentialScalarWhereWithAggregatesInput = {
    AND?: PasswordCredentialScalarWhereWithAggregatesInput | PasswordCredentialScalarWhereWithAggregatesInput[]
    OR?: PasswordCredentialScalarWhereWithAggregatesInput[]
    NOT?: PasswordCredentialScalarWhereWithAggregatesInput | PasswordCredentialScalarWhereWithAggregatesInput[]
    userId?: UuidWithAggregatesFilter<"PasswordCredential"> | string
    passwordHash?: StringWithAggregatesFilter<"PasswordCredential"> | string
    updatedAt?: DateTimeWithAggregatesFilter<"PasswordCredential"> | Date | string
  }

  export type SessionWhereInput = {
    AND?: SessionWhereInput | SessionWhereInput[]
    OR?: SessionWhereInput[]
    NOT?: SessionWhereInput | SessionWhereInput[]
    id?: UuidFilter<"Session"> | string
    userId?: UuidFilter<"Session"> | string
    refreshTokenHash?: StringFilter<"Session"> | string
    familyId?: UuidFilter<"Session"> | string
    lastActiveAt?: DateTimeFilter<"Session"> | Date | string
    userAgent?: StringNullableFilter<"Session"> | string | null
    ip?: StringNullableFilter<"Session"> | string | null
    expiresAt?: DateTimeFilter<"Session"> | Date | string
    revokedAt?: DateTimeNullableFilter<"Session"> | Date | string | null
    createdAt?: DateTimeFilter<"Session"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type SessionOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    refreshTokenHash?: SortOrder
    familyId?: SortOrder
    lastActiveAt?: SortOrder
    userAgent?: SortOrderInput | SortOrder
    ip?: SortOrderInput | SortOrder
    expiresAt?: SortOrder
    revokedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type SessionWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    refreshTokenHash?: string
    AND?: SessionWhereInput | SessionWhereInput[]
    OR?: SessionWhereInput[]
    NOT?: SessionWhereInput | SessionWhereInput[]
    userId?: UuidFilter<"Session"> | string
    familyId?: UuidFilter<"Session"> | string
    lastActiveAt?: DateTimeFilter<"Session"> | Date | string
    userAgent?: StringNullableFilter<"Session"> | string | null
    ip?: StringNullableFilter<"Session"> | string | null
    expiresAt?: DateTimeFilter<"Session"> | Date | string
    revokedAt?: DateTimeNullableFilter<"Session"> | Date | string | null
    createdAt?: DateTimeFilter<"Session"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id" | "refreshTokenHash">

  export type SessionOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    refreshTokenHash?: SortOrder
    familyId?: SortOrder
    lastActiveAt?: SortOrder
    userAgent?: SortOrderInput | SortOrder
    ip?: SortOrderInput | SortOrder
    expiresAt?: SortOrder
    revokedAt?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    _count?: SessionCountOrderByAggregateInput
    _max?: SessionMaxOrderByAggregateInput
    _min?: SessionMinOrderByAggregateInput
  }

  export type SessionScalarWhereWithAggregatesInput = {
    AND?: SessionScalarWhereWithAggregatesInput | SessionScalarWhereWithAggregatesInput[]
    OR?: SessionScalarWhereWithAggregatesInput[]
    NOT?: SessionScalarWhereWithAggregatesInput | SessionScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"Session"> | string
    userId?: UuidWithAggregatesFilter<"Session"> | string
    refreshTokenHash?: StringWithAggregatesFilter<"Session"> | string
    familyId?: UuidWithAggregatesFilter<"Session"> | string
    lastActiveAt?: DateTimeWithAggregatesFilter<"Session"> | Date | string
    userAgent?: StringNullableWithAggregatesFilter<"Session"> | string | null
    ip?: StringNullableWithAggregatesFilter<"Session"> | string | null
    expiresAt?: DateTimeWithAggregatesFilter<"Session"> | Date | string
    revokedAt?: DateTimeNullableWithAggregatesFilter<"Session"> | Date | string | null
    createdAt?: DateTimeWithAggregatesFilter<"Session"> | Date | string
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

  export type OAuthAccountWhereInput = {
    AND?: OAuthAccountWhereInput | OAuthAccountWhereInput[]
    OR?: OAuthAccountWhereInput[]
    NOT?: OAuthAccountWhereInput | OAuthAccountWhereInput[]
    id?: UuidFilter<"OAuthAccount"> | string
    userId?: UuidFilter<"OAuthAccount"> | string
    provider?: StringFilter<"OAuthAccount"> | string
    providerAccountId?: StringFilter<"OAuthAccount"> | string
    email?: StringFilter<"OAuthAccount"> | string
    createdAt?: DateTimeFilter<"OAuthAccount"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type OAuthAccountOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    provider?: SortOrder
    providerAccountId?: SortOrder
    email?: SortOrder
    createdAt?: SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type OAuthAccountWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    provider_providerAccountId?: OAuthAccountProviderProviderAccountIdCompoundUniqueInput
    AND?: OAuthAccountWhereInput | OAuthAccountWhereInput[]
    OR?: OAuthAccountWhereInput[]
    NOT?: OAuthAccountWhereInput | OAuthAccountWhereInput[]
    userId?: UuidFilter<"OAuthAccount"> | string
    provider?: StringFilter<"OAuthAccount"> | string
    providerAccountId?: StringFilter<"OAuthAccount"> | string
    email?: StringFilter<"OAuthAccount"> | string
    createdAt?: DateTimeFilter<"OAuthAccount"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id" | "provider_providerAccountId">

  export type OAuthAccountOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    provider?: SortOrder
    providerAccountId?: SortOrder
    email?: SortOrder
    createdAt?: SortOrder
    _count?: OAuthAccountCountOrderByAggregateInput
    _max?: OAuthAccountMaxOrderByAggregateInput
    _min?: OAuthAccountMinOrderByAggregateInput
  }

  export type OAuthAccountScalarWhereWithAggregatesInput = {
    AND?: OAuthAccountScalarWhereWithAggregatesInput | OAuthAccountScalarWhereWithAggregatesInput[]
    OR?: OAuthAccountScalarWhereWithAggregatesInput[]
    NOT?: OAuthAccountScalarWhereWithAggregatesInput | OAuthAccountScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"OAuthAccount"> | string
    userId?: UuidWithAggregatesFilter<"OAuthAccount"> | string
    provider?: StringWithAggregatesFilter<"OAuthAccount"> | string
    providerAccountId?: StringWithAggregatesFilter<"OAuthAccount"> | string
    email?: StringWithAggregatesFilter<"OAuthAccount"> | string
    createdAt?: DateTimeWithAggregatesFilter<"OAuthAccount"> | Date | string
  }

  export type PasskeyCredentialWhereInput = {
    AND?: PasskeyCredentialWhereInput | PasskeyCredentialWhereInput[]
    OR?: PasskeyCredentialWhereInput[]
    NOT?: PasskeyCredentialWhereInput | PasskeyCredentialWhereInput[]
    id?: UuidFilter<"PasskeyCredential"> | string
    userId?: UuidFilter<"PasskeyCredential"> | string
    credentialId?: StringFilter<"PasskeyCredential"> | string
    publicKey?: StringFilter<"PasskeyCredential"> | string
    counter?: IntFilter<"PasskeyCredential"> | number
    deviceName?: StringNullableFilter<"PasskeyCredential"> | string | null
    createdAt?: DateTimeFilter<"PasskeyCredential"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }

  export type PasskeyCredentialOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    credentialId?: SortOrder
    publicKey?: SortOrder
    counter?: SortOrder
    deviceName?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type PasskeyCredentialWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    credentialId?: string
    AND?: PasskeyCredentialWhereInput | PasskeyCredentialWhereInput[]
    OR?: PasskeyCredentialWhereInput[]
    NOT?: PasskeyCredentialWhereInput | PasskeyCredentialWhereInput[]
    userId?: UuidFilter<"PasskeyCredential"> | string
    publicKey?: StringFilter<"PasskeyCredential"> | string
    counter?: IntFilter<"PasskeyCredential"> | number
    deviceName?: StringNullableFilter<"PasskeyCredential"> | string | null
    createdAt?: DateTimeFilter<"PasskeyCredential"> | Date | string
    user?: XOR<UserScalarRelationFilter, UserWhereInput>
  }, "id" | "credentialId">

  export type PasskeyCredentialOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    credentialId?: SortOrder
    publicKey?: SortOrder
    counter?: SortOrder
    deviceName?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    _count?: PasskeyCredentialCountOrderByAggregateInput
    _avg?: PasskeyCredentialAvgOrderByAggregateInput
    _max?: PasskeyCredentialMaxOrderByAggregateInput
    _min?: PasskeyCredentialMinOrderByAggregateInput
    _sum?: PasskeyCredentialSumOrderByAggregateInput
  }

  export type PasskeyCredentialScalarWhereWithAggregatesInput = {
    AND?: PasskeyCredentialScalarWhereWithAggregatesInput | PasskeyCredentialScalarWhereWithAggregatesInput[]
    OR?: PasskeyCredentialScalarWhereWithAggregatesInput[]
    NOT?: PasskeyCredentialScalarWhereWithAggregatesInput | PasskeyCredentialScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"PasskeyCredential"> | string
    userId?: UuidWithAggregatesFilter<"PasskeyCredential"> | string
    credentialId?: StringWithAggregatesFilter<"PasskeyCredential"> | string
    publicKey?: StringWithAggregatesFilter<"PasskeyCredential"> | string
    counter?: IntWithAggregatesFilter<"PasskeyCredential"> | number
    deviceName?: StringNullableWithAggregatesFilter<"PasskeyCredential"> | string | null
    createdAt?: DateTimeWithAggregatesFilter<"PasskeyCredential"> | Date | string
  }

  export type PasskeyChallengeWhereInput = {
    AND?: PasskeyChallengeWhereInput | PasskeyChallengeWhereInput[]
    OR?: PasskeyChallengeWhereInput[]
    NOT?: PasskeyChallengeWhereInput | PasskeyChallengeWhereInput[]
    id?: UuidFilter<"PasskeyChallenge"> | string
    userId?: UuidNullableFilter<"PasskeyChallenge"> | string | null
    challenge?: StringFilter<"PasskeyChallenge"> | string
    type?: StringFilter<"PasskeyChallenge"> | string
    expiresAt?: DateTimeFilter<"PasskeyChallenge"> | Date | string
    createdAt?: DateTimeFilter<"PasskeyChallenge"> | Date | string
    user?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
  }

  export type PasskeyChallengeOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrderInput | SortOrder
    challenge?: SortOrder
    type?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
    user?: UserOrderByWithRelationInput
  }

  export type PasskeyChallengeWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    challenge?: string
    AND?: PasskeyChallengeWhereInput | PasskeyChallengeWhereInput[]
    OR?: PasskeyChallengeWhereInput[]
    NOT?: PasskeyChallengeWhereInput | PasskeyChallengeWhereInput[]
    userId?: UuidNullableFilter<"PasskeyChallenge"> | string | null
    type?: StringFilter<"PasskeyChallenge"> | string
    expiresAt?: DateTimeFilter<"PasskeyChallenge"> | Date | string
    createdAt?: DateTimeFilter<"PasskeyChallenge"> | Date | string
    user?: XOR<UserNullableScalarRelationFilter, UserWhereInput> | null
  }, "id" | "challenge">

  export type PasskeyChallengeOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrderInput | SortOrder
    challenge?: SortOrder
    type?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
    _count?: PasskeyChallengeCountOrderByAggregateInput
    _max?: PasskeyChallengeMaxOrderByAggregateInput
    _min?: PasskeyChallengeMinOrderByAggregateInput
  }

  export type PasskeyChallengeScalarWhereWithAggregatesInput = {
    AND?: PasskeyChallengeScalarWhereWithAggregatesInput | PasskeyChallengeScalarWhereWithAggregatesInput[]
    OR?: PasskeyChallengeScalarWhereWithAggregatesInput[]
    NOT?: PasskeyChallengeScalarWhereWithAggregatesInput | PasskeyChallengeScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"PasskeyChallenge"> | string
    userId?: UuidNullableWithAggregatesFilter<"PasskeyChallenge"> | string | null
    challenge?: StringWithAggregatesFilter<"PasskeyChallenge"> | string
    type?: StringWithAggregatesFilter<"PasskeyChallenge"> | string
    expiresAt?: DateTimeWithAggregatesFilter<"PasskeyChallenge"> | Date | string
    createdAt?: DateTimeWithAggregatesFilter<"PasskeyChallenge"> | Date | string
  }

  export type UserCreateInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialCreateNestedOneWithoutUserInput
    sessions?: SessionCreateNestedManyWithoutUserInput
    totpCredential?: TotpCredentialCreateNestedOneWithoutUserInput
    oauthAccounts?: OAuthAccountCreateNestedManyWithoutUserInput
    passkeyCredentials?: PasskeyCredentialCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialUncheckedCreateNestedOneWithoutUserInput
    sessions?: SessionUncheckedCreateNestedManyWithoutUserInput
    totpCredential?: TotpCredentialUncheckedCreateNestedOneWithoutUserInput
    oauthAccounts?: OAuthAccountUncheckedCreateNestedManyWithoutUserInput
    passkeyCredentials?: PasskeyCredentialUncheckedCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeUncheckedCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpUncheckedCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUpdateOneWithoutUserNestedInput
    sessions?: SessionUpdateManyWithoutUserNestedInput
    totpCredential?: TotpCredentialUpdateOneWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUpdateManyWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUncheckedUpdateOneWithoutUserNestedInput
    sessions?: SessionUncheckedUpdateManyWithoutUserNestedInput
    totpCredential?: TotpCredentialUncheckedUpdateOneWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUncheckedUpdateManyWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUncheckedUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUncheckedUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUncheckedUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserCreateManyInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type UserUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UserUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UsernameChangeCreateInput = {
    id?: string
    previousUsername: string
    newUsername: string
    changedAt?: Date | string
    user: UserCreateNestedOneWithoutUsernameChangesInput
  }

  export type UsernameChangeUncheckedCreateInput = {
    id?: string
    userId: string
    previousUsername: string
    newUsername: string
    changedAt?: Date | string
  }

  export type UsernameChangeUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    previousUsername?: StringFieldUpdateOperationsInput | string
    newUsername?: StringFieldUpdateOperationsInput | string
    changedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutUsernameChangesNestedInput
  }

  export type UsernameChangeUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    previousUsername?: StringFieldUpdateOperationsInput | string
    newUsername?: StringFieldUpdateOperationsInput | string
    changedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UsernameChangeCreateManyInput = {
    id?: string
    userId: string
    previousUsername: string
    newUsername: string
    changedAt?: Date | string
  }

  export type UsernameChangeUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    previousUsername?: StringFieldUpdateOperationsInput | string
    newUsername?: StringFieldUpdateOperationsInput | string
    changedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UsernameChangeUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    previousUsername?: StringFieldUpdateOperationsInput | string
    newUsername?: StringFieldUpdateOperationsInput | string
    changedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailOtpCreateInput = {
    id?: string
    codeHash: string
    expiresAt: Date | string
    attempts?: number
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutEmailOtpsInput
  }

  export type EmailOtpUncheckedCreateInput = {
    id?: string
    userId: string
    codeHash: string
    expiresAt: Date | string
    attempts?: number
    createdAt?: Date | string
  }

  export type EmailOtpUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    codeHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    attempts?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutEmailOtpsNestedInput
  }

  export type EmailOtpUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    codeHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    attempts?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailOtpCreateManyInput = {
    id?: string
    userId: string
    codeHash: string
    expiresAt: Date | string
    attempts?: number
    createdAt?: Date | string
  }

  export type EmailOtpUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    codeHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    attempts?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailOtpUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    codeHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    attempts?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type TotpCredentialCreateInput = {
    encryptedSecret: string
    verifiedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutTotpCredentialInput
  }

  export type TotpCredentialUncheckedCreateInput = {
    userId: string
    encryptedSecret: string
    verifiedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type TotpCredentialUpdateInput = {
    encryptedSecret?: StringFieldUpdateOperationsInput | string
    verifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutTotpCredentialNestedInput
  }

  export type TotpCredentialUncheckedUpdateInput = {
    userId?: StringFieldUpdateOperationsInput | string
    encryptedSecret?: StringFieldUpdateOperationsInput | string
    verifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type TotpCredentialCreateManyInput = {
    userId: string
    encryptedSecret: string
    verifiedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type TotpCredentialUpdateManyMutationInput = {
    encryptedSecret?: StringFieldUpdateOperationsInput | string
    verifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type TotpCredentialUncheckedUpdateManyInput = {
    userId?: StringFieldUpdateOperationsInput | string
    encryptedSecret?: StringFieldUpdateOperationsInput | string
    verifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasswordCredentialCreateInput = {
    passwordHash: string
    updatedAt?: Date | string
    user: UserCreateNestedOneWithoutPasswordCredentialInput
  }

  export type PasswordCredentialUncheckedCreateInput = {
    userId: string
    passwordHash: string
    updatedAt?: Date | string
  }

  export type PasswordCredentialUpdateInput = {
    passwordHash?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutPasswordCredentialNestedInput
  }

  export type PasswordCredentialUncheckedUpdateInput = {
    userId?: StringFieldUpdateOperationsInput | string
    passwordHash?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasswordCredentialCreateManyInput = {
    userId: string
    passwordHash: string
    updatedAt?: Date | string
  }

  export type PasswordCredentialUpdateManyMutationInput = {
    passwordHash?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasswordCredentialUncheckedUpdateManyInput = {
    userId?: StringFieldUpdateOperationsInput | string
    passwordHash?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SessionCreateInput = {
    id?: string
    refreshTokenHash: string
    familyId: string
    lastActiveAt?: Date | string
    userAgent?: string | null
    ip?: string | null
    expiresAt: Date | string
    revokedAt?: Date | string | null
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutSessionsInput
  }

  export type SessionUncheckedCreateInput = {
    id?: string
    userId: string
    refreshTokenHash: string
    familyId: string
    lastActiveAt?: Date | string
    userAgent?: string | null
    ip?: string | null
    expiresAt: Date | string
    revokedAt?: Date | string | null
    createdAt?: Date | string
  }

  export type SessionUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    refreshTokenHash?: StringFieldUpdateOperationsInput | string
    familyId?: StringFieldUpdateOperationsInput | string
    lastActiveAt?: DateTimeFieldUpdateOperationsInput | Date | string
    userAgent?: NullableStringFieldUpdateOperationsInput | string | null
    ip?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    revokedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutSessionsNestedInput
  }

  export type SessionUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    refreshTokenHash?: StringFieldUpdateOperationsInput | string
    familyId?: StringFieldUpdateOperationsInput | string
    lastActiveAt?: DateTimeFieldUpdateOperationsInput | Date | string
    userAgent?: NullableStringFieldUpdateOperationsInput | string | null
    ip?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    revokedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SessionCreateManyInput = {
    id?: string
    userId: string
    refreshTokenHash: string
    familyId: string
    lastActiveAt?: Date | string
    userAgent?: string | null
    ip?: string | null
    expiresAt: Date | string
    revokedAt?: Date | string | null
    createdAt?: Date | string
  }

  export type SessionUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    refreshTokenHash?: StringFieldUpdateOperationsInput | string
    familyId?: StringFieldUpdateOperationsInput | string
    lastActiveAt?: DateTimeFieldUpdateOperationsInput | Date | string
    userAgent?: NullableStringFieldUpdateOperationsInput | string | null
    ip?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    revokedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SessionUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    refreshTokenHash?: StringFieldUpdateOperationsInput | string
    familyId?: StringFieldUpdateOperationsInput | string
    lastActiveAt?: DateTimeFieldUpdateOperationsInput | Date | string
    userAgent?: NullableStringFieldUpdateOperationsInput | string | null
    ip?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    revokedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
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

  export type OAuthAccountCreateInput = {
    id?: string
    provider: string
    providerAccountId: string
    email: string
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutOauthAccountsInput
  }

  export type OAuthAccountUncheckedCreateInput = {
    id?: string
    userId: string
    provider: string
    providerAccountId: string
    email: string
    createdAt?: Date | string
  }

  export type OAuthAccountUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    provider?: StringFieldUpdateOperationsInput | string
    providerAccountId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutOauthAccountsNestedInput
  }

  export type OAuthAccountUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    provider?: StringFieldUpdateOperationsInput | string
    providerAccountId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OAuthAccountCreateManyInput = {
    id?: string
    userId: string
    provider: string
    providerAccountId: string
    email: string
    createdAt?: Date | string
  }

  export type OAuthAccountUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    provider?: StringFieldUpdateOperationsInput | string
    providerAccountId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OAuthAccountUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    provider?: StringFieldUpdateOperationsInput | string
    providerAccountId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasskeyCredentialCreateInput = {
    id?: string
    credentialId: string
    publicKey: string
    counter?: number
    deviceName?: string | null
    createdAt?: Date | string
    user: UserCreateNestedOneWithoutPasskeyCredentialsInput
  }

  export type PasskeyCredentialUncheckedCreateInput = {
    id?: string
    userId: string
    credentialId: string
    publicKey: string
    counter?: number
    deviceName?: string | null
    createdAt?: Date | string
  }

  export type PasskeyCredentialUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    credentialId?: StringFieldUpdateOperationsInput | string
    publicKey?: StringFieldUpdateOperationsInput | string
    counter?: IntFieldUpdateOperationsInput | number
    deviceName?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneRequiredWithoutPasskeyCredentialsNestedInput
  }

  export type PasskeyCredentialUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    credentialId?: StringFieldUpdateOperationsInput | string
    publicKey?: StringFieldUpdateOperationsInput | string
    counter?: IntFieldUpdateOperationsInput | number
    deviceName?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasskeyCredentialCreateManyInput = {
    id?: string
    userId: string
    credentialId: string
    publicKey: string
    counter?: number
    deviceName?: string | null
    createdAt?: Date | string
  }

  export type PasskeyCredentialUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    credentialId?: StringFieldUpdateOperationsInput | string
    publicKey?: StringFieldUpdateOperationsInput | string
    counter?: IntFieldUpdateOperationsInput | number
    deviceName?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasskeyCredentialUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    credentialId?: StringFieldUpdateOperationsInput | string
    publicKey?: StringFieldUpdateOperationsInput | string
    counter?: IntFieldUpdateOperationsInput | number
    deviceName?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasskeyChallengeCreateInput = {
    id?: string
    challenge: string
    type: string
    expiresAt: Date | string
    createdAt?: Date | string
    user?: UserCreateNestedOneWithoutPasskeyChallengesInput
  }

  export type PasskeyChallengeUncheckedCreateInput = {
    id?: string
    userId?: string | null
    challenge: string
    type: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type PasskeyChallengeUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    challenge?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    user?: UserUpdateOneWithoutPasskeyChallengesNestedInput
  }

  export type PasskeyChallengeUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: NullableStringFieldUpdateOperationsInput | string | null
    challenge?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasskeyChallengeCreateManyInput = {
    id?: string
    userId?: string | null
    challenge: string
    type: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type PasskeyChallengeUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    challenge?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasskeyChallengeUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: NullableStringFieldUpdateOperationsInput | string | null
    challenge?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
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

  export type EnumAccountTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.AccountType | EnumAccountTypeFieldRefInput<$PrismaModel>
    in?: $Enums.AccountType[] | ListEnumAccountTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.AccountType[] | ListEnumAccountTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumAccountTypeFilter<$PrismaModel> | $Enums.AccountType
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

  export type BoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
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

  export type FloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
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

  export type PasswordCredentialNullableScalarRelationFilter = {
    is?: PasswordCredentialWhereInput | null
    isNot?: PasswordCredentialWhereInput | null
  }

  export type SessionListRelationFilter = {
    every?: SessionWhereInput
    some?: SessionWhereInput
    none?: SessionWhereInput
  }

  export type TotpCredentialNullableScalarRelationFilter = {
    is?: TotpCredentialWhereInput | null
    isNot?: TotpCredentialWhereInput | null
  }

  export type OAuthAccountListRelationFilter = {
    every?: OAuthAccountWhereInput
    some?: OAuthAccountWhereInput
    none?: OAuthAccountWhereInput
  }

  export type PasskeyCredentialListRelationFilter = {
    every?: PasskeyCredentialWhereInput
    some?: PasskeyCredentialWhereInput
    none?: PasskeyCredentialWhereInput
  }

  export type PasskeyChallengeListRelationFilter = {
    every?: PasskeyChallengeWhereInput
    some?: PasskeyChallengeWhereInput
    none?: PasskeyChallengeWhereInput
  }

  export type EmailOtpListRelationFilter = {
    every?: EmailOtpWhereInput
    some?: EmailOtpWhereInput
    none?: EmailOtpWhereInput
  }

  export type UsernameChangeListRelationFilter = {
    every?: UsernameChangeWhereInput
    some?: UsernameChangeWhereInput
    none?: UsernameChangeWhereInput
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type SessionOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type OAuthAccountOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type PasskeyCredentialOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type PasskeyChallengeOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type EmailOtpOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type UsernameChangeOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type UserCountOrderByAggregateInput = {
    id?: SortOrder
    username?: SortOrder
    accountType?: SortOrder
    name?: SortOrder
    email?: SortOrder
    emailVerified?: SortOrder
    dob?: SortOrder
    birthDate?: SortOrder
    passwordHash?: SortOrder
    googleId?: SortOrder
    expiresAt?: SortOrder
    lat?: SortOrder
    lng?: SortOrder
    locationUpdatedAt?: SortOrder
    showNearby?: SortOrder
    showActivityStatus?: SortOrder
    lastActiveAt?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type UserAvgOrderByAggregateInput = {
    lat?: SortOrder
    lng?: SortOrder
  }

  export type UserMaxOrderByAggregateInput = {
    id?: SortOrder
    username?: SortOrder
    accountType?: SortOrder
    name?: SortOrder
    email?: SortOrder
    emailVerified?: SortOrder
    dob?: SortOrder
    birthDate?: SortOrder
    passwordHash?: SortOrder
    googleId?: SortOrder
    expiresAt?: SortOrder
    lat?: SortOrder
    lng?: SortOrder
    locationUpdatedAt?: SortOrder
    showNearby?: SortOrder
    showActivityStatus?: SortOrder
    lastActiveAt?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type UserMinOrderByAggregateInput = {
    id?: SortOrder
    username?: SortOrder
    accountType?: SortOrder
    name?: SortOrder
    email?: SortOrder
    emailVerified?: SortOrder
    dob?: SortOrder
    birthDate?: SortOrder
    passwordHash?: SortOrder
    googleId?: SortOrder
    expiresAt?: SortOrder
    lat?: SortOrder
    lng?: SortOrder
    locationUpdatedAt?: SortOrder
    showNearby?: SortOrder
    showActivityStatus?: SortOrder
    lastActiveAt?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type UserSumOrderByAggregateInput = {
    lat?: SortOrder
    lng?: SortOrder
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

  export type EnumAccountTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.AccountType | EnumAccountTypeFieldRefInput<$PrismaModel>
    in?: $Enums.AccountType[] | ListEnumAccountTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.AccountType[] | ListEnumAccountTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumAccountTypeWithAggregatesFilter<$PrismaModel> | $Enums.AccountType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumAccountTypeFilter<$PrismaModel>
    _max?: NestedEnumAccountTypeFilter<$PrismaModel>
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

  export type BoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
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

  export type FloatNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedFloatNullableFilter<$PrismaModel>
    _min?: NestedFloatNullableFilter<$PrismaModel>
    _max?: NestedFloatNullableFilter<$PrismaModel>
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

  export type UserScalarRelationFilter = {
    is?: UserWhereInput
    isNot?: UserWhereInput
  }

  export type UsernameChangeCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    previousUsername?: SortOrder
    newUsername?: SortOrder
    changedAt?: SortOrder
  }

  export type UsernameChangeMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    previousUsername?: SortOrder
    newUsername?: SortOrder
    changedAt?: SortOrder
  }

  export type UsernameChangeMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    previousUsername?: SortOrder
    newUsername?: SortOrder
    changedAt?: SortOrder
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

  export type EmailOtpCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    codeHash?: SortOrder
    expiresAt?: SortOrder
    attempts?: SortOrder
    createdAt?: SortOrder
  }

  export type EmailOtpAvgOrderByAggregateInput = {
    attempts?: SortOrder
  }

  export type EmailOtpMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    codeHash?: SortOrder
    expiresAt?: SortOrder
    attempts?: SortOrder
    createdAt?: SortOrder
  }

  export type EmailOtpMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    codeHash?: SortOrder
    expiresAt?: SortOrder
    attempts?: SortOrder
    createdAt?: SortOrder
  }

  export type EmailOtpSumOrderByAggregateInput = {
    attempts?: SortOrder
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

  export type TotpCredentialCountOrderByAggregateInput = {
    userId?: SortOrder
    encryptedSecret?: SortOrder
    verifiedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type TotpCredentialMaxOrderByAggregateInput = {
    userId?: SortOrder
    encryptedSecret?: SortOrder
    verifiedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type TotpCredentialMinOrderByAggregateInput = {
    userId?: SortOrder
    encryptedSecret?: SortOrder
    verifiedAt?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type PasswordCredentialCountOrderByAggregateInput = {
    userId?: SortOrder
    passwordHash?: SortOrder
    updatedAt?: SortOrder
  }

  export type PasswordCredentialMaxOrderByAggregateInput = {
    userId?: SortOrder
    passwordHash?: SortOrder
    updatedAt?: SortOrder
  }

  export type PasswordCredentialMinOrderByAggregateInput = {
    userId?: SortOrder
    passwordHash?: SortOrder
    updatedAt?: SortOrder
  }

  export type SessionCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    refreshTokenHash?: SortOrder
    familyId?: SortOrder
    lastActiveAt?: SortOrder
    userAgent?: SortOrder
    ip?: SortOrder
    expiresAt?: SortOrder
    revokedAt?: SortOrder
    createdAt?: SortOrder
  }

  export type SessionMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    refreshTokenHash?: SortOrder
    familyId?: SortOrder
    lastActiveAt?: SortOrder
    userAgent?: SortOrder
    ip?: SortOrder
    expiresAt?: SortOrder
    revokedAt?: SortOrder
    createdAt?: SortOrder
  }

  export type SessionMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    refreshTokenHash?: SortOrder
    familyId?: SortOrder
    lastActiveAt?: SortOrder
    userAgent?: SortOrder
    ip?: SortOrder
    expiresAt?: SortOrder
    revokedAt?: SortOrder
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

  export type OAuthAccountProviderProviderAccountIdCompoundUniqueInput = {
    provider: string
    providerAccountId: string
  }

  export type OAuthAccountCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    provider?: SortOrder
    providerAccountId?: SortOrder
    email?: SortOrder
    createdAt?: SortOrder
  }

  export type OAuthAccountMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    provider?: SortOrder
    providerAccountId?: SortOrder
    email?: SortOrder
    createdAt?: SortOrder
  }

  export type OAuthAccountMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    provider?: SortOrder
    providerAccountId?: SortOrder
    email?: SortOrder
    createdAt?: SortOrder
  }

  export type PasskeyCredentialCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    credentialId?: SortOrder
    publicKey?: SortOrder
    counter?: SortOrder
    deviceName?: SortOrder
    createdAt?: SortOrder
  }

  export type PasskeyCredentialAvgOrderByAggregateInput = {
    counter?: SortOrder
  }

  export type PasskeyCredentialMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    credentialId?: SortOrder
    publicKey?: SortOrder
    counter?: SortOrder
    deviceName?: SortOrder
    createdAt?: SortOrder
  }

  export type PasskeyCredentialMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    credentialId?: SortOrder
    publicKey?: SortOrder
    counter?: SortOrder
    deviceName?: SortOrder
    createdAt?: SortOrder
  }

  export type PasskeyCredentialSumOrderByAggregateInput = {
    counter?: SortOrder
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

  export type UserNullableScalarRelationFilter = {
    is?: UserWhereInput | null
    isNot?: UserWhereInput | null
  }

  export type PasskeyChallengeCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    challenge?: SortOrder
    type?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type PasskeyChallengeMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    challenge?: SortOrder
    type?: SortOrder
    expiresAt?: SortOrder
    createdAt?: SortOrder
  }

  export type PasskeyChallengeMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    challenge?: SortOrder
    type?: SortOrder
    expiresAt?: SortOrder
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

  export type PasswordCredentialCreateNestedOneWithoutUserInput = {
    create?: XOR<PasswordCredentialCreateWithoutUserInput, PasswordCredentialUncheckedCreateWithoutUserInput>
    connectOrCreate?: PasswordCredentialCreateOrConnectWithoutUserInput
    connect?: PasswordCredentialWhereUniqueInput
  }

  export type SessionCreateNestedManyWithoutUserInput = {
    create?: XOR<SessionCreateWithoutUserInput, SessionUncheckedCreateWithoutUserInput> | SessionCreateWithoutUserInput[] | SessionUncheckedCreateWithoutUserInput[]
    connectOrCreate?: SessionCreateOrConnectWithoutUserInput | SessionCreateOrConnectWithoutUserInput[]
    createMany?: SessionCreateManyUserInputEnvelope
    connect?: SessionWhereUniqueInput | SessionWhereUniqueInput[]
  }

  export type TotpCredentialCreateNestedOneWithoutUserInput = {
    create?: XOR<TotpCredentialCreateWithoutUserInput, TotpCredentialUncheckedCreateWithoutUserInput>
    connectOrCreate?: TotpCredentialCreateOrConnectWithoutUserInput
    connect?: TotpCredentialWhereUniqueInput
  }

  export type OAuthAccountCreateNestedManyWithoutUserInput = {
    create?: XOR<OAuthAccountCreateWithoutUserInput, OAuthAccountUncheckedCreateWithoutUserInput> | OAuthAccountCreateWithoutUserInput[] | OAuthAccountUncheckedCreateWithoutUserInput[]
    connectOrCreate?: OAuthAccountCreateOrConnectWithoutUserInput | OAuthAccountCreateOrConnectWithoutUserInput[]
    createMany?: OAuthAccountCreateManyUserInputEnvelope
    connect?: OAuthAccountWhereUniqueInput | OAuthAccountWhereUniqueInput[]
  }

  export type PasskeyCredentialCreateNestedManyWithoutUserInput = {
    create?: XOR<PasskeyCredentialCreateWithoutUserInput, PasskeyCredentialUncheckedCreateWithoutUserInput> | PasskeyCredentialCreateWithoutUserInput[] | PasskeyCredentialUncheckedCreateWithoutUserInput[]
    connectOrCreate?: PasskeyCredentialCreateOrConnectWithoutUserInput | PasskeyCredentialCreateOrConnectWithoutUserInput[]
    createMany?: PasskeyCredentialCreateManyUserInputEnvelope
    connect?: PasskeyCredentialWhereUniqueInput | PasskeyCredentialWhereUniqueInput[]
  }

  export type PasskeyChallengeCreateNestedManyWithoutUserInput = {
    create?: XOR<PasskeyChallengeCreateWithoutUserInput, PasskeyChallengeUncheckedCreateWithoutUserInput> | PasskeyChallengeCreateWithoutUserInput[] | PasskeyChallengeUncheckedCreateWithoutUserInput[]
    connectOrCreate?: PasskeyChallengeCreateOrConnectWithoutUserInput | PasskeyChallengeCreateOrConnectWithoutUserInput[]
    createMany?: PasskeyChallengeCreateManyUserInputEnvelope
    connect?: PasskeyChallengeWhereUniqueInput | PasskeyChallengeWhereUniqueInput[]
  }

  export type EmailOtpCreateNestedManyWithoutUserInput = {
    create?: XOR<EmailOtpCreateWithoutUserInput, EmailOtpUncheckedCreateWithoutUserInput> | EmailOtpCreateWithoutUserInput[] | EmailOtpUncheckedCreateWithoutUserInput[]
    connectOrCreate?: EmailOtpCreateOrConnectWithoutUserInput | EmailOtpCreateOrConnectWithoutUserInput[]
    createMany?: EmailOtpCreateManyUserInputEnvelope
    connect?: EmailOtpWhereUniqueInput | EmailOtpWhereUniqueInput[]
  }

  export type UsernameChangeCreateNestedManyWithoutUserInput = {
    create?: XOR<UsernameChangeCreateWithoutUserInput, UsernameChangeUncheckedCreateWithoutUserInput> | UsernameChangeCreateWithoutUserInput[] | UsernameChangeUncheckedCreateWithoutUserInput[]
    connectOrCreate?: UsernameChangeCreateOrConnectWithoutUserInput | UsernameChangeCreateOrConnectWithoutUserInput[]
    createMany?: UsernameChangeCreateManyUserInputEnvelope
    connect?: UsernameChangeWhereUniqueInput | UsernameChangeWhereUniqueInput[]
  }

  export type PasswordCredentialUncheckedCreateNestedOneWithoutUserInput = {
    create?: XOR<PasswordCredentialCreateWithoutUserInput, PasswordCredentialUncheckedCreateWithoutUserInput>
    connectOrCreate?: PasswordCredentialCreateOrConnectWithoutUserInput
    connect?: PasswordCredentialWhereUniqueInput
  }

  export type SessionUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<SessionCreateWithoutUserInput, SessionUncheckedCreateWithoutUserInput> | SessionCreateWithoutUserInput[] | SessionUncheckedCreateWithoutUserInput[]
    connectOrCreate?: SessionCreateOrConnectWithoutUserInput | SessionCreateOrConnectWithoutUserInput[]
    createMany?: SessionCreateManyUserInputEnvelope
    connect?: SessionWhereUniqueInput | SessionWhereUniqueInput[]
  }

  export type TotpCredentialUncheckedCreateNestedOneWithoutUserInput = {
    create?: XOR<TotpCredentialCreateWithoutUserInput, TotpCredentialUncheckedCreateWithoutUserInput>
    connectOrCreate?: TotpCredentialCreateOrConnectWithoutUserInput
    connect?: TotpCredentialWhereUniqueInput
  }

  export type OAuthAccountUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<OAuthAccountCreateWithoutUserInput, OAuthAccountUncheckedCreateWithoutUserInput> | OAuthAccountCreateWithoutUserInput[] | OAuthAccountUncheckedCreateWithoutUserInput[]
    connectOrCreate?: OAuthAccountCreateOrConnectWithoutUserInput | OAuthAccountCreateOrConnectWithoutUserInput[]
    createMany?: OAuthAccountCreateManyUserInputEnvelope
    connect?: OAuthAccountWhereUniqueInput | OAuthAccountWhereUniqueInput[]
  }

  export type PasskeyCredentialUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<PasskeyCredentialCreateWithoutUserInput, PasskeyCredentialUncheckedCreateWithoutUserInput> | PasskeyCredentialCreateWithoutUserInput[] | PasskeyCredentialUncheckedCreateWithoutUserInput[]
    connectOrCreate?: PasskeyCredentialCreateOrConnectWithoutUserInput | PasskeyCredentialCreateOrConnectWithoutUserInput[]
    createMany?: PasskeyCredentialCreateManyUserInputEnvelope
    connect?: PasskeyCredentialWhereUniqueInput | PasskeyCredentialWhereUniqueInput[]
  }

  export type PasskeyChallengeUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<PasskeyChallengeCreateWithoutUserInput, PasskeyChallengeUncheckedCreateWithoutUserInput> | PasskeyChallengeCreateWithoutUserInput[] | PasskeyChallengeUncheckedCreateWithoutUserInput[]
    connectOrCreate?: PasskeyChallengeCreateOrConnectWithoutUserInput | PasskeyChallengeCreateOrConnectWithoutUserInput[]
    createMany?: PasskeyChallengeCreateManyUserInputEnvelope
    connect?: PasskeyChallengeWhereUniqueInput | PasskeyChallengeWhereUniqueInput[]
  }

  export type EmailOtpUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<EmailOtpCreateWithoutUserInput, EmailOtpUncheckedCreateWithoutUserInput> | EmailOtpCreateWithoutUserInput[] | EmailOtpUncheckedCreateWithoutUserInput[]
    connectOrCreate?: EmailOtpCreateOrConnectWithoutUserInput | EmailOtpCreateOrConnectWithoutUserInput[]
    createMany?: EmailOtpCreateManyUserInputEnvelope
    connect?: EmailOtpWhereUniqueInput | EmailOtpWhereUniqueInput[]
  }

  export type UsernameChangeUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<UsernameChangeCreateWithoutUserInput, UsernameChangeUncheckedCreateWithoutUserInput> | UsernameChangeCreateWithoutUserInput[] | UsernameChangeUncheckedCreateWithoutUserInput[]
    connectOrCreate?: UsernameChangeCreateOrConnectWithoutUserInput | UsernameChangeCreateOrConnectWithoutUserInput[]
    createMany?: UsernameChangeCreateManyUserInputEnvelope
    connect?: UsernameChangeWhereUniqueInput | UsernameChangeWhereUniqueInput[]
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type EnumAccountTypeFieldUpdateOperationsInput = {
    set?: $Enums.AccountType
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type BoolFieldUpdateOperationsInput = {
    set?: boolean
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type NullableFloatFieldUpdateOperationsInput = {
    set?: number | null
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type PasswordCredentialUpdateOneWithoutUserNestedInput = {
    create?: XOR<PasswordCredentialCreateWithoutUserInput, PasswordCredentialUncheckedCreateWithoutUserInput>
    connectOrCreate?: PasswordCredentialCreateOrConnectWithoutUserInput
    upsert?: PasswordCredentialUpsertWithoutUserInput
    disconnect?: PasswordCredentialWhereInput | boolean
    delete?: PasswordCredentialWhereInput | boolean
    connect?: PasswordCredentialWhereUniqueInput
    update?: XOR<XOR<PasswordCredentialUpdateToOneWithWhereWithoutUserInput, PasswordCredentialUpdateWithoutUserInput>, PasswordCredentialUncheckedUpdateWithoutUserInput>
  }

  export type SessionUpdateManyWithoutUserNestedInput = {
    create?: XOR<SessionCreateWithoutUserInput, SessionUncheckedCreateWithoutUserInput> | SessionCreateWithoutUserInput[] | SessionUncheckedCreateWithoutUserInput[]
    connectOrCreate?: SessionCreateOrConnectWithoutUserInput | SessionCreateOrConnectWithoutUserInput[]
    upsert?: SessionUpsertWithWhereUniqueWithoutUserInput | SessionUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: SessionCreateManyUserInputEnvelope
    set?: SessionWhereUniqueInput | SessionWhereUniqueInput[]
    disconnect?: SessionWhereUniqueInput | SessionWhereUniqueInput[]
    delete?: SessionWhereUniqueInput | SessionWhereUniqueInput[]
    connect?: SessionWhereUniqueInput | SessionWhereUniqueInput[]
    update?: SessionUpdateWithWhereUniqueWithoutUserInput | SessionUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: SessionUpdateManyWithWhereWithoutUserInput | SessionUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: SessionScalarWhereInput | SessionScalarWhereInput[]
  }

  export type TotpCredentialUpdateOneWithoutUserNestedInput = {
    create?: XOR<TotpCredentialCreateWithoutUserInput, TotpCredentialUncheckedCreateWithoutUserInput>
    connectOrCreate?: TotpCredentialCreateOrConnectWithoutUserInput
    upsert?: TotpCredentialUpsertWithoutUserInput
    disconnect?: TotpCredentialWhereInput | boolean
    delete?: TotpCredentialWhereInput | boolean
    connect?: TotpCredentialWhereUniqueInput
    update?: XOR<XOR<TotpCredentialUpdateToOneWithWhereWithoutUserInput, TotpCredentialUpdateWithoutUserInput>, TotpCredentialUncheckedUpdateWithoutUserInput>
  }

  export type OAuthAccountUpdateManyWithoutUserNestedInput = {
    create?: XOR<OAuthAccountCreateWithoutUserInput, OAuthAccountUncheckedCreateWithoutUserInput> | OAuthAccountCreateWithoutUserInput[] | OAuthAccountUncheckedCreateWithoutUserInput[]
    connectOrCreate?: OAuthAccountCreateOrConnectWithoutUserInput | OAuthAccountCreateOrConnectWithoutUserInput[]
    upsert?: OAuthAccountUpsertWithWhereUniqueWithoutUserInput | OAuthAccountUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: OAuthAccountCreateManyUserInputEnvelope
    set?: OAuthAccountWhereUniqueInput | OAuthAccountWhereUniqueInput[]
    disconnect?: OAuthAccountWhereUniqueInput | OAuthAccountWhereUniqueInput[]
    delete?: OAuthAccountWhereUniqueInput | OAuthAccountWhereUniqueInput[]
    connect?: OAuthAccountWhereUniqueInput | OAuthAccountWhereUniqueInput[]
    update?: OAuthAccountUpdateWithWhereUniqueWithoutUserInput | OAuthAccountUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: OAuthAccountUpdateManyWithWhereWithoutUserInput | OAuthAccountUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: OAuthAccountScalarWhereInput | OAuthAccountScalarWhereInput[]
  }

  export type PasskeyCredentialUpdateManyWithoutUserNestedInput = {
    create?: XOR<PasskeyCredentialCreateWithoutUserInput, PasskeyCredentialUncheckedCreateWithoutUserInput> | PasskeyCredentialCreateWithoutUserInput[] | PasskeyCredentialUncheckedCreateWithoutUserInput[]
    connectOrCreate?: PasskeyCredentialCreateOrConnectWithoutUserInput | PasskeyCredentialCreateOrConnectWithoutUserInput[]
    upsert?: PasskeyCredentialUpsertWithWhereUniqueWithoutUserInput | PasskeyCredentialUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: PasskeyCredentialCreateManyUserInputEnvelope
    set?: PasskeyCredentialWhereUniqueInput | PasskeyCredentialWhereUniqueInput[]
    disconnect?: PasskeyCredentialWhereUniqueInput | PasskeyCredentialWhereUniqueInput[]
    delete?: PasskeyCredentialWhereUniqueInput | PasskeyCredentialWhereUniqueInput[]
    connect?: PasskeyCredentialWhereUniqueInput | PasskeyCredentialWhereUniqueInput[]
    update?: PasskeyCredentialUpdateWithWhereUniqueWithoutUserInput | PasskeyCredentialUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: PasskeyCredentialUpdateManyWithWhereWithoutUserInput | PasskeyCredentialUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: PasskeyCredentialScalarWhereInput | PasskeyCredentialScalarWhereInput[]
  }

  export type PasskeyChallengeUpdateManyWithoutUserNestedInput = {
    create?: XOR<PasskeyChallengeCreateWithoutUserInput, PasskeyChallengeUncheckedCreateWithoutUserInput> | PasskeyChallengeCreateWithoutUserInput[] | PasskeyChallengeUncheckedCreateWithoutUserInput[]
    connectOrCreate?: PasskeyChallengeCreateOrConnectWithoutUserInput | PasskeyChallengeCreateOrConnectWithoutUserInput[]
    upsert?: PasskeyChallengeUpsertWithWhereUniqueWithoutUserInput | PasskeyChallengeUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: PasskeyChallengeCreateManyUserInputEnvelope
    set?: PasskeyChallengeWhereUniqueInput | PasskeyChallengeWhereUniqueInput[]
    disconnect?: PasskeyChallengeWhereUniqueInput | PasskeyChallengeWhereUniqueInput[]
    delete?: PasskeyChallengeWhereUniqueInput | PasskeyChallengeWhereUniqueInput[]
    connect?: PasskeyChallengeWhereUniqueInput | PasskeyChallengeWhereUniqueInput[]
    update?: PasskeyChallengeUpdateWithWhereUniqueWithoutUserInput | PasskeyChallengeUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: PasskeyChallengeUpdateManyWithWhereWithoutUserInput | PasskeyChallengeUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: PasskeyChallengeScalarWhereInput | PasskeyChallengeScalarWhereInput[]
  }

  export type EmailOtpUpdateManyWithoutUserNestedInput = {
    create?: XOR<EmailOtpCreateWithoutUserInput, EmailOtpUncheckedCreateWithoutUserInput> | EmailOtpCreateWithoutUserInput[] | EmailOtpUncheckedCreateWithoutUserInput[]
    connectOrCreate?: EmailOtpCreateOrConnectWithoutUserInput | EmailOtpCreateOrConnectWithoutUserInput[]
    upsert?: EmailOtpUpsertWithWhereUniqueWithoutUserInput | EmailOtpUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: EmailOtpCreateManyUserInputEnvelope
    set?: EmailOtpWhereUniqueInput | EmailOtpWhereUniqueInput[]
    disconnect?: EmailOtpWhereUniqueInput | EmailOtpWhereUniqueInput[]
    delete?: EmailOtpWhereUniqueInput | EmailOtpWhereUniqueInput[]
    connect?: EmailOtpWhereUniqueInput | EmailOtpWhereUniqueInput[]
    update?: EmailOtpUpdateWithWhereUniqueWithoutUserInput | EmailOtpUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: EmailOtpUpdateManyWithWhereWithoutUserInput | EmailOtpUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: EmailOtpScalarWhereInput | EmailOtpScalarWhereInput[]
  }

  export type UsernameChangeUpdateManyWithoutUserNestedInput = {
    create?: XOR<UsernameChangeCreateWithoutUserInput, UsernameChangeUncheckedCreateWithoutUserInput> | UsernameChangeCreateWithoutUserInput[] | UsernameChangeUncheckedCreateWithoutUserInput[]
    connectOrCreate?: UsernameChangeCreateOrConnectWithoutUserInput | UsernameChangeCreateOrConnectWithoutUserInput[]
    upsert?: UsernameChangeUpsertWithWhereUniqueWithoutUserInput | UsernameChangeUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: UsernameChangeCreateManyUserInputEnvelope
    set?: UsernameChangeWhereUniqueInput | UsernameChangeWhereUniqueInput[]
    disconnect?: UsernameChangeWhereUniqueInput | UsernameChangeWhereUniqueInput[]
    delete?: UsernameChangeWhereUniqueInput | UsernameChangeWhereUniqueInput[]
    connect?: UsernameChangeWhereUniqueInput | UsernameChangeWhereUniqueInput[]
    update?: UsernameChangeUpdateWithWhereUniqueWithoutUserInput | UsernameChangeUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: UsernameChangeUpdateManyWithWhereWithoutUserInput | UsernameChangeUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: UsernameChangeScalarWhereInput | UsernameChangeScalarWhereInput[]
  }

  export type PasswordCredentialUncheckedUpdateOneWithoutUserNestedInput = {
    create?: XOR<PasswordCredentialCreateWithoutUserInput, PasswordCredentialUncheckedCreateWithoutUserInput>
    connectOrCreate?: PasswordCredentialCreateOrConnectWithoutUserInput
    upsert?: PasswordCredentialUpsertWithoutUserInput
    disconnect?: PasswordCredentialWhereInput | boolean
    delete?: PasswordCredentialWhereInput | boolean
    connect?: PasswordCredentialWhereUniqueInput
    update?: XOR<XOR<PasswordCredentialUpdateToOneWithWhereWithoutUserInput, PasswordCredentialUpdateWithoutUserInput>, PasswordCredentialUncheckedUpdateWithoutUserInput>
  }

  export type SessionUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<SessionCreateWithoutUserInput, SessionUncheckedCreateWithoutUserInput> | SessionCreateWithoutUserInput[] | SessionUncheckedCreateWithoutUserInput[]
    connectOrCreate?: SessionCreateOrConnectWithoutUserInput | SessionCreateOrConnectWithoutUserInput[]
    upsert?: SessionUpsertWithWhereUniqueWithoutUserInput | SessionUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: SessionCreateManyUserInputEnvelope
    set?: SessionWhereUniqueInput | SessionWhereUniqueInput[]
    disconnect?: SessionWhereUniqueInput | SessionWhereUniqueInput[]
    delete?: SessionWhereUniqueInput | SessionWhereUniqueInput[]
    connect?: SessionWhereUniqueInput | SessionWhereUniqueInput[]
    update?: SessionUpdateWithWhereUniqueWithoutUserInput | SessionUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: SessionUpdateManyWithWhereWithoutUserInput | SessionUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: SessionScalarWhereInput | SessionScalarWhereInput[]
  }

  export type TotpCredentialUncheckedUpdateOneWithoutUserNestedInput = {
    create?: XOR<TotpCredentialCreateWithoutUserInput, TotpCredentialUncheckedCreateWithoutUserInput>
    connectOrCreate?: TotpCredentialCreateOrConnectWithoutUserInput
    upsert?: TotpCredentialUpsertWithoutUserInput
    disconnect?: TotpCredentialWhereInput | boolean
    delete?: TotpCredentialWhereInput | boolean
    connect?: TotpCredentialWhereUniqueInput
    update?: XOR<XOR<TotpCredentialUpdateToOneWithWhereWithoutUserInput, TotpCredentialUpdateWithoutUserInput>, TotpCredentialUncheckedUpdateWithoutUserInput>
  }

  export type OAuthAccountUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<OAuthAccountCreateWithoutUserInput, OAuthAccountUncheckedCreateWithoutUserInput> | OAuthAccountCreateWithoutUserInput[] | OAuthAccountUncheckedCreateWithoutUserInput[]
    connectOrCreate?: OAuthAccountCreateOrConnectWithoutUserInput | OAuthAccountCreateOrConnectWithoutUserInput[]
    upsert?: OAuthAccountUpsertWithWhereUniqueWithoutUserInput | OAuthAccountUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: OAuthAccountCreateManyUserInputEnvelope
    set?: OAuthAccountWhereUniqueInput | OAuthAccountWhereUniqueInput[]
    disconnect?: OAuthAccountWhereUniqueInput | OAuthAccountWhereUniqueInput[]
    delete?: OAuthAccountWhereUniqueInput | OAuthAccountWhereUniqueInput[]
    connect?: OAuthAccountWhereUniqueInput | OAuthAccountWhereUniqueInput[]
    update?: OAuthAccountUpdateWithWhereUniqueWithoutUserInput | OAuthAccountUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: OAuthAccountUpdateManyWithWhereWithoutUserInput | OAuthAccountUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: OAuthAccountScalarWhereInput | OAuthAccountScalarWhereInput[]
  }

  export type PasskeyCredentialUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<PasskeyCredentialCreateWithoutUserInput, PasskeyCredentialUncheckedCreateWithoutUserInput> | PasskeyCredentialCreateWithoutUserInput[] | PasskeyCredentialUncheckedCreateWithoutUserInput[]
    connectOrCreate?: PasskeyCredentialCreateOrConnectWithoutUserInput | PasskeyCredentialCreateOrConnectWithoutUserInput[]
    upsert?: PasskeyCredentialUpsertWithWhereUniqueWithoutUserInput | PasskeyCredentialUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: PasskeyCredentialCreateManyUserInputEnvelope
    set?: PasskeyCredentialWhereUniqueInput | PasskeyCredentialWhereUniqueInput[]
    disconnect?: PasskeyCredentialWhereUniqueInput | PasskeyCredentialWhereUniqueInput[]
    delete?: PasskeyCredentialWhereUniqueInput | PasskeyCredentialWhereUniqueInput[]
    connect?: PasskeyCredentialWhereUniqueInput | PasskeyCredentialWhereUniqueInput[]
    update?: PasskeyCredentialUpdateWithWhereUniqueWithoutUserInput | PasskeyCredentialUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: PasskeyCredentialUpdateManyWithWhereWithoutUserInput | PasskeyCredentialUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: PasskeyCredentialScalarWhereInput | PasskeyCredentialScalarWhereInput[]
  }

  export type PasskeyChallengeUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<PasskeyChallengeCreateWithoutUserInput, PasskeyChallengeUncheckedCreateWithoutUserInput> | PasskeyChallengeCreateWithoutUserInput[] | PasskeyChallengeUncheckedCreateWithoutUserInput[]
    connectOrCreate?: PasskeyChallengeCreateOrConnectWithoutUserInput | PasskeyChallengeCreateOrConnectWithoutUserInput[]
    upsert?: PasskeyChallengeUpsertWithWhereUniqueWithoutUserInput | PasskeyChallengeUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: PasskeyChallengeCreateManyUserInputEnvelope
    set?: PasskeyChallengeWhereUniqueInput | PasskeyChallengeWhereUniqueInput[]
    disconnect?: PasskeyChallengeWhereUniqueInput | PasskeyChallengeWhereUniqueInput[]
    delete?: PasskeyChallengeWhereUniqueInput | PasskeyChallengeWhereUniqueInput[]
    connect?: PasskeyChallengeWhereUniqueInput | PasskeyChallengeWhereUniqueInput[]
    update?: PasskeyChallengeUpdateWithWhereUniqueWithoutUserInput | PasskeyChallengeUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: PasskeyChallengeUpdateManyWithWhereWithoutUserInput | PasskeyChallengeUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: PasskeyChallengeScalarWhereInput | PasskeyChallengeScalarWhereInput[]
  }

  export type EmailOtpUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<EmailOtpCreateWithoutUserInput, EmailOtpUncheckedCreateWithoutUserInput> | EmailOtpCreateWithoutUserInput[] | EmailOtpUncheckedCreateWithoutUserInput[]
    connectOrCreate?: EmailOtpCreateOrConnectWithoutUserInput | EmailOtpCreateOrConnectWithoutUserInput[]
    upsert?: EmailOtpUpsertWithWhereUniqueWithoutUserInput | EmailOtpUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: EmailOtpCreateManyUserInputEnvelope
    set?: EmailOtpWhereUniqueInput | EmailOtpWhereUniqueInput[]
    disconnect?: EmailOtpWhereUniqueInput | EmailOtpWhereUniqueInput[]
    delete?: EmailOtpWhereUniqueInput | EmailOtpWhereUniqueInput[]
    connect?: EmailOtpWhereUniqueInput | EmailOtpWhereUniqueInput[]
    update?: EmailOtpUpdateWithWhereUniqueWithoutUserInput | EmailOtpUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: EmailOtpUpdateManyWithWhereWithoutUserInput | EmailOtpUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: EmailOtpScalarWhereInput | EmailOtpScalarWhereInput[]
  }

  export type UsernameChangeUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<UsernameChangeCreateWithoutUserInput, UsernameChangeUncheckedCreateWithoutUserInput> | UsernameChangeCreateWithoutUserInput[] | UsernameChangeUncheckedCreateWithoutUserInput[]
    connectOrCreate?: UsernameChangeCreateOrConnectWithoutUserInput | UsernameChangeCreateOrConnectWithoutUserInput[]
    upsert?: UsernameChangeUpsertWithWhereUniqueWithoutUserInput | UsernameChangeUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: UsernameChangeCreateManyUserInputEnvelope
    set?: UsernameChangeWhereUniqueInput | UsernameChangeWhereUniqueInput[]
    disconnect?: UsernameChangeWhereUniqueInput | UsernameChangeWhereUniqueInput[]
    delete?: UsernameChangeWhereUniqueInput | UsernameChangeWhereUniqueInput[]
    connect?: UsernameChangeWhereUniqueInput | UsernameChangeWhereUniqueInput[]
    update?: UsernameChangeUpdateWithWhereUniqueWithoutUserInput | UsernameChangeUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: UsernameChangeUpdateManyWithWhereWithoutUserInput | UsernameChangeUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: UsernameChangeScalarWhereInput | UsernameChangeScalarWhereInput[]
  }

  export type UserCreateNestedOneWithoutUsernameChangesInput = {
    create?: XOR<UserCreateWithoutUsernameChangesInput, UserUncheckedCreateWithoutUsernameChangesInput>
    connectOrCreate?: UserCreateOrConnectWithoutUsernameChangesInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutUsernameChangesNestedInput = {
    create?: XOR<UserCreateWithoutUsernameChangesInput, UserUncheckedCreateWithoutUsernameChangesInput>
    connectOrCreate?: UserCreateOrConnectWithoutUsernameChangesInput
    upsert?: UserUpsertWithoutUsernameChangesInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutUsernameChangesInput, UserUpdateWithoutUsernameChangesInput>, UserUncheckedUpdateWithoutUsernameChangesInput>
  }

  export type UserCreateNestedOneWithoutEmailOtpsInput = {
    create?: XOR<UserCreateWithoutEmailOtpsInput, UserUncheckedCreateWithoutEmailOtpsInput>
    connectOrCreate?: UserCreateOrConnectWithoutEmailOtpsInput
    connect?: UserWhereUniqueInput
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type UserUpdateOneRequiredWithoutEmailOtpsNestedInput = {
    create?: XOR<UserCreateWithoutEmailOtpsInput, UserUncheckedCreateWithoutEmailOtpsInput>
    connectOrCreate?: UserCreateOrConnectWithoutEmailOtpsInput
    upsert?: UserUpsertWithoutEmailOtpsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutEmailOtpsInput, UserUpdateWithoutEmailOtpsInput>, UserUncheckedUpdateWithoutEmailOtpsInput>
  }

  export type UserCreateNestedOneWithoutTotpCredentialInput = {
    create?: XOR<UserCreateWithoutTotpCredentialInput, UserUncheckedCreateWithoutTotpCredentialInput>
    connectOrCreate?: UserCreateOrConnectWithoutTotpCredentialInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutTotpCredentialNestedInput = {
    create?: XOR<UserCreateWithoutTotpCredentialInput, UserUncheckedCreateWithoutTotpCredentialInput>
    connectOrCreate?: UserCreateOrConnectWithoutTotpCredentialInput
    upsert?: UserUpsertWithoutTotpCredentialInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutTotpCredentialInput, UserUpdateWithoutTotpCredentialInput>, UserUncheckedUpdateWithoutTotpCredentialInput>
  }

  export type UserCreateNestedOneWithoutPasswordCredentialInput = {
    create?: XOR<UserCreateWithoutPasswordCredentialInput, UserUncheckedCreateWithoutPasswordCredentialInput>
    connectOrCreate?: UserCreateOrConnectWithoutPasswordCredentialInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutPasswordCredentialNestedInput = {
    create?: XOR<UserCreateWithoutPasswordCredentialInput, UserUncheckedCreateWithoutPasswordCredentialInput>
    connectOrCreate?: UserCreateOrConnectWithoutPasswordCredentialInput
    upsert?: UserUpsertWithoutPasswordCredentialInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutPasswordCredentialInput, UserUpdateWithoutPasswordCredentialInput>, UserUncheckedUpdateWithoutPasswordCredentialInput>
  }

  export type UserCreateNestedOneWithoutSessionsInput = {
    create?: XOR<UserCreateWithoutSessionsInput, UserUncheckedCreateWithoutSessionsInput>
    connectOrCreate?: UserCreateOrConnectWithoutSessionsInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutSessionsNestedInput = {
    create?: XOR<UserCreateWithoutSessionsInput, UserUncheckedCreateWithoutSessionsInput>
    connectOrCreate?: UserCreateOrConnectWithoutSessionsInput
    upsert?: UserUpsertWithoutSessionsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutSessionsInput, UserUpdateWithoutSessionsInput>, UserUncheckedUpdateWithoutSessionsInput>
  }

  export type UserCreateNestedOneWithoutOauthAccountsInput = {
    create?: XOR<UserCreateWithoutOauthAccountsInput, UserUncheckedCreateWithoutOauthAccountsInput>
    connectOrCreate?: UserCreateOrConnectWithoutOauthAccountsInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutOauthAccountsNestedInput = {
    create?: XOR<UserCreateWithoutOauthAccountsInput, UserUncheckedCreateWithoutOauthAccountsInput>
    connectOrCreate?: UserCreateOrConnectWithoutOauthAccountsInput
    upsert?: UserUpsertWithoutOauthAccountsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutOauthAccountsInput, UserUpdateWithoutOauthAccountsInput>, UserUncheckedUpdateWithoutOauthAccountsInput>
  }

  export type UserCreateNestedOneWithoutPasskeyCredentialsInput = {
    create?: XOR<UserCreateWithoutPasskeyCredentialsInput, UserUncheckedCreateWithoutPasskeyCredentialsInput>
    connectOrCreate?: UserCreateOrConnectWithoutPasskeyCredentialsInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneRequiredWithoutPasskeyCredentialsNestedInput = {
    create?: XOR<UserCreateWithoutPasskeyCredentialsInput, UserUncheckedCreateWithoutPasskeyCredentialsInput>
    connectOrCreate?: UserCreateOrConnectWithoutPasskeyCredentialsInput
    upsert?: UserUpsertWithoutPasskeyCredentialsInput
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutPasskeyCredentialsInput, UserUpdateWithoutPasskeyCredentialsInput>, UserUncheckedUpdateWithoutPasskeyCredentialsInput>
  }

  export type UserCreateNestedOneWithoutPasskeyChallengesInput = {
    create?: XOR<UserCreateWithoutPasskeyChallengesInput, UserUncheckedCreateWithoutPasskeyChallengesInput>
    connectOrCreate?: UserCreateOrConnectWithoutPasskeyChallengesInput
    connect?: UserWhereUniqueInput
  }

  export type UserUpdateOneWithoutPasskeyChallengesNestedInput = {
    create?: XOR<UserCreateWithoutPasskeyChallengesInput, UserUncheckedCreateWithoutPasskeyChallengesInput>
    connectOrCreate?: UserCreateOrConnectWithoutPasskeyChallengesInput
    upsert?: UserUpsertWithoutPasskeyChallengesInput
    disconnect?: UserWhereInput | boolean
    delete?: UserWhereInput | boolean
    connect?: UserWhereUniqueInput
    update?: XOR<XOR<UserUpdateToOneWithWhereWithoutPasskeyChallengesInput, UserUpdateWithoutPasskeyChallengesInput>, UserUncheckedUpdateWithoutPasskeyChallengesInput>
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

  export type NestedEnumAccountTypeFilter<$PrismaModel = never> = {
    equals?: $Enums.AccountType | EnumAccountTypeFieldRefInput<$PrismaModel>
    in?: $Enums.AccountType[] | ListEnumAccountTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.AccountType[] | ListEnumAccountTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumAccountTypeFilter<$PrismaModel> | $Enums.AccountType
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

  export type NestedBoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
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

  export type NestedFloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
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

  export type NestedEnumAccountTypeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.AccountType | EnumAccountTypeFieldRefInput<$PrismaModel>
    in?: $Enums.AccountType[] | ListEnumAccountTypeFieldRefInput<$PrismaModel>
    notIn?: $Enums.AccountType[] | ListEnumAccountTypeFieldRefInput<$PrismaModel>
    not?: NestedEnumAccountTypeWithAggregatesFilter<$PrismaModel> | $Enums.AccountType
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumAccountTypeFilter<$PrismaModel>
    _max?: NestedEnumAccountTypeFilter<$PrismaModel>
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

  export type NestedBoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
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

  export type NestedFloatNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedFloatNullableFilter<$PrismaModel>
    _min?: NestedFloatNullableFilter<$PrismaModel>
    _max?: NestedFloatNullableFilter<$PrismaModel>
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

  export type PasswordCredentialCreateWithoutUserInput = {
    passwordHash: string
    updatedAt?: Date | string
  }

  export type PasswordCredentialUncheckedCreateWithoutUserInput = {
    passwordHash: string
    updatedAt?: Date | string
  }

  export type PasswordCredentialCreateOrConnectWithoutUserInput = {
    where: PasswordCredentialWhereUniqueInput
    create: XOR<PasswordCredentialCreateWithoutUserInput, PasswordCredentialUncheckedCreateWithoutUserInput>
  }

  export type SessionCreateWithoutUserInput = {
    id?: string
    refreshTokenHash: string
    familyId: string
    lastActiveAt?: Date | string
    userAgent?: string | null
    ip?: string | null
    expiresAt: Date | string
    revokedAt?: Date | string | null
    createdAt?: Date | string
  }

  export type SessionUncheckedCreateWithoutUserInput = {
    id?: string
    refreshTokenHash: string
    familyId: string
    lastActiveAt?: Date | string
    userAgent?: string | null
    ip?: string | null
    expiresAt: Date | string
    revokedAt?: Date | string | null
    createdAt?: Date | string
  }

  export type SessionCreateOrConnectWithoutUserInput = {
    where: SessionWhereUniqueInput
    create: XOR<SessionCreateWithoutUserInput, SessionUncheckedCreateWithoutUserInput>
  }

  export type SessionCreateManyUserInputEnvelope = {
    data: SessionCreateManyUserInput | SessionCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type TotpCredentialCreateWithoutUserInput = {
    encryptedSecret: string
    verifiedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type TotpCredentialUncheckedCreateWithoutUserInput = {
    encryptedSecret: string
    verifiedAt?: Date | string | null
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type TotpCredentialCreateOrConnectWithoutUserInput = {
    where: TotpCredentialWhereUniqueInput
    create: XOR<TotpCredentialCreateWithoutUserInput, TotpCredentialUncheckedCreateWithoutUserInput>
  }

  export type OAuthAccountCreateWithoutUserInput = {
    id?: string
    provider: string
    providerAccountId: string
    email: string
    createdAt?: Date | string
  }

  export type OAuthAccountUncheckedCreateWithoutUserInput = {
    id?: string
    provider: string
    providerAccountId: string
    email: string
    createdAt?: Date | string
  }

  export type OAuthAccountCreateOrConnectWithoutUserInput = {
    where: OAuthAccountWhereUniqueInput
    create: XOR<OAuthAccountCreateWithoutUserInput, OAuthAccountUncheckedCreateWithoutUserInput>
  }

  export type OAuthAccountCreateManyUserInputEnvelope = {
    data: OAuthAccountCreateManyUserInput | OAuthAccountCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type PasskeyCredentialCreateWithoutUserInput = {
    id?: string
    credentialId: string
    publicKey: string
    counter?: number
    deviceName?: string | null
    createdAt?: Date | string
  }

  export type PasskeyCredentialUncheckedCreateWithoutUserInput = {
    id?: string
    credentialId: string
    publicKey: string
    counter?: number
    deviceName?: string | null
    createdAt?: Date | string
  }

  export type PasskeyCredentialCreateOrConnectWithoutUserInput = {
    where: PasskeyCredentialWhereUniqueInput
    create: XOR<PasskeyCredentialCreateWithoutUserInput, PasskeyCredentialUncheckedCreateWithoutUserInput>
  }

  export type PasskeyCredentialCreateManyUserInputEnvelope = {
    data: PasskeyCredentialCreateManyUserInput | PasskeyCredentialCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type PasskeyChallengeCreateWithoutUserInput = {
    id?: string
    challenge: string
    type: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type PasskeyChallengeUncheckedCreateWithoutUserInput = {
    id?: string
    challenge: string
    type: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type PasskeyChallengeCreateOrConnectWithoutUserInput = {
    where: PasskeyChallengeWhereUniqueInput
    create: XOR<PasskeyChallengeCreateWithoutUserInput, PasskeyChallengeUncheckedCreateWithoutUserInput>
  }

  export type PasskeyChallengeCreateManyUserInputEnvelope = {
    data: PasskeyChallengeCreateManyUserInput | PasskeyChallengeCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type EmailOtpCreateWithoutUserInput = {
    id?: string
    codeHash: string
    expiresAt: Date | string
    attempts?: number
    createdAt?: Date | string
  }

  export type EmailOtpUncheckedCreateWithoutUserInput = {
    id?: string
    codeHash: string
    expiresAt: Date | string
    attempts?: number
    createdAt?: Date | string
  }

  export type EmailOtpCreateOrConnectWithoutUserInput = {
    where: EmailOtpWhereUniqueInput
    create: XOR<EmailOtpCreateWithoutUserInput, EmailOtpUncheckedCreateWithoutUserInput>
  }

  export type EmailOtpCreateManyUserInputEnvelope = {
    data: EmailOtpCreateManyUserInput | EmailOtpCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type UsernameChangeCreateWithoutUserInput = {
    id?: string
    previousUsername: string
    newUsername: string
    changedAt?: Date | string
  }

  export type UsernameChangeUncheckedCreateWithoutUserInput = {
    id?: string
    previousUsername: string
    newUsername: string
    changedAt?: Date | string
  }

  export type UsernameChangeCreateOrConnectWithoutUserInput = {
    where: UsernameChangeWhereUniqueInput
    create: XOR<UsernameChangeCreateWithoutUserInput, UsernameChangeUncheckedCreateWithoutUserInput>
  }

  export type UsernameChangeCreateManyUserInputEnvelope = {
    data: UsernameChangeCreateManyUserInput | UsernameChangeCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type PasswordCredentialUpsertWithoutUserInput = {
    update: XOR<PasswordCredentialUpdateWithoutUserInput, PasswordCredentialUncheckedUpdateWithoutUserInput>
    create: XOR<PasswordCredentialCreateWithoutUserInput, PasswordCredentialUncheckedCreateWithoutUserInput>
    where?: PasswordCredentialWhereInput
  }

  export type PasswordCredentialUpdateToOneWithWhereWithoutUserInput = {
    where?: PasswordCredentialWhereInput
    data: XOR<PasswordCredentialUpdateWithoutUserInput, PasswordCredentialUncheckedUpdateWithoutUserInput>
  }

  export type PasswordCredentialUpdateWithoutUserInput = {
    passwordHash?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasswordCredentialUncheckedUpdateWithoutUserInput = {
    passwordHash?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SessionUpsertWithWhereUniqueWithoutUserInput = {
    where: SessionWhereUniqueInput
    update: XOR<SessionUpdateWithoutUserInput, SessionUncheckedUpdateWithoutUserInput>
    create: XOR<SessionCreateWithoutUserInput, SessionUncheckedCreateWithoutUserInput>
  }

  export type SessionUpdateWithWhereUniqueWithoutUserInput = {
    where: SessionWhereUniqueInput
    data: XOR<SessionUpdateWithoutUserInput, SessionUncheckedUpdateWithoutUserInput>
  }

  export type SessionUpdateManyWithWhereWithoutUserInput = {
    where: SessionScalarWhereInput
    data: XOR<SessionUpdateManyMutationInput, SessionUncheckedUpdateManyWithoutUserInput>
  }

  export type SessionScalarWhereInput = {
    AND?: SessionScalarWhereInput | SessionScalarWhereInput[]
    OR?: SessionScalarWhereInput[]
    NOT?: SessionScalarWhereInput | SessionScalarWhereInput[]
    id?: UuidFilter<"Session"> | string
    userId?: UuidFilter<"Session"> | string
    refreshTokenHash?: StringFilter<"Session"> | string
    familyId?: UuidFilter<"Session"> | string
    lastActiveAt?: DateTimeFilter<"Session"> | Date | string
    userAgent?: StringNullableFilter<"Session"> | string | null
    ip?: StringNullableFilter<"Session"> | string | null
    expiresAt?: DateTimeFilter<"Session"> | Date | string
    revokedAt?: DateTimeNullableFilter<"Session"> | Date | string | null
    createdAt?: DateTimeFilter<"Session"> | Date | string
  }

  export type TotpCredentialUpsertWithoutUserInput = {
    update: XOR<TotpCredentialUpdateWithoutUserInput, TotpCredentialUncheckedUpdateWithoutUserInput>
    create: XOR<TotpCredentialCreateWithoutUserInput, TotpCredentialUncheckedCreateWithoutUserInput>
    where?: TotpCredentialWhereInput
  }

  export type TotpCredentialUpdateToOneWithWhereWithoutUserInput = {
    where?: TotpCredentialWhereInput
    data: XOR<TotpCredentialUpdateWithoutUserInput, TotpCredentialUncheckedUpdateWithoutUserInput>
  }

  export type TotpCredentialUpdateWithoutUserInput = {
    encryptedSecret?: StringFieldUpdateOperationsInput | string
    verifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type TotpCredentialUncheckedUpdateWithoutUserInput = {
    encryptedSecret?: StringFieldUpdateOperationsInput | string
    verifiedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OAuthAccountUpsertWithWhereUniqueWithoutUserInput = {
    where: OAuthAccountWhereUniqueInput
    update: XOR<OAuthAccountUpdateWithoutUserInput, OAuthAccountUncheckedUpdateWithoutUserInput>
    create: XOR<OAuthAccountCreateWithoutUserInput, OAuthAccountUncheckedCreateWithoutUserInput>
  }

  export type OAuthAccountUpdateWithWhereUniqueWithoutUserInput = {
    where: OAuthAccountWhereUniqueInput
    data: XOR<OAuthAccountUpdateWithoutUserInput, OAuthAccountUncheckedUpdateWithoutUserInput>
  }

  export type OAuthAccountUpdateManyWithWhereWithoutUserInput = {
    where: OAuthAccountScalarWhereInput
    data: XOR<OAuthAccountUpdateManyMutationInput, OAuthAccountUncheckedUpdateManyWithoutUserInput>
  }

  export type OAuthAccountScalarWhereInput = {
    AND?: OAuthAccountScalarWhereInput | OAuthAccountScalarWhereInput[]
    OR?: OAuthAccountScalarWhereInput[]
    NOT?: OAuthAccountScalarWhereInput | OAuthAccountScalarWhereInput[]
    id?: UuidFilter<"OAuthAccount"> | string
    userId?: UuidFilter<"OAuthAccount"> | string
    provider?: StringFilter<"OAuthAccount"> | string
    providerAccountId?: StringFilter<"OAuthAccount"> | string
    email?: StringFilter<"OAuthAccount"> | string
    createdAt?: DateTimeFilter<"OAuthAccount"> | Date | string
  }

  export type PasskeyCredentialUpsertWithWhereUniqueWithoutUserInput = {
    where: PasskeyCredentialWhereUniqueInput
    update: XOR<PasskeyCredentialUpdateWithoutUserInput, PasskeyCredentialUncheckedUpdateWithoutUserInput>
    create: XOR<PasskeyCredentialCreateWithoutUserInput, PasskeyCredentialUncheckedCreateWithoutUserInput>
  }

  export type PasskeyCredentialUpdateWithWhereUniqueWithoutUserInput = {
    where: PasskeyCredentialWhereUniqueInput
    data: XOR<PasskeyCredentialUpdateWithoutUserInput, PasskeyCredentialUncheckedUpdateWithoutUserInput>
  }

  export type PasskeyCredentialUpdateManyWithWhereWithoutUserInput = {
    where: PasskeyCredentialScalarWhereInput
    data: XOR<PasskeyCredentialUpdateManyMutationInput, PasskeyCredentialUncheckedUpdateManyWithoutUserInput>
  }

  export type PasskeyCredentialScalarWhereInput = {
    AND?: PasskeyCredentialScalarWhereInput | PasskeyCredentialScalarWhereInput[]
    OR?: PasskeyCredentialScalarWhereInput[]
    NOT?: PasskeyCredentialScalarWhereInput | PasskeyCredentialScalarWhereInput[]
    id?: UuidFilter<"PasskeyCredential"> | string
    userId?: UuidFilter<"PasskeyCredential"> | string
    credentialId?: StringFilter<"PasskeyCredential"> | string
    publicKey?: StringFilter<"PasskeyCredential"> | string
    counter?: IntFilter<"PasskeyCredential"> | number
    deviceName?: StringNullableFilter<"PasskeyCredential"> | string | null
    createdAt?: DateTimeFilter<"PasskeyCredential"> | Date | string
  }

  export type PasskeyChallengeUpsertWithWhereUniqueWithoutUserInput = {
    where: PasskeyChallengeWhereUniqueInput
    update: XOR<PasskeyChallengeUpdateWithoutUserInput, PasskeyChallengeUncheckedUpdateWithoutUserInput>
    create: XOR<PasskeyChallengeCreateWithoutUserInput, PasskeyChallengeUncheckedCreateWithoutUserInput>
  }

  export type PasskeyChallengeUpdateWithWhereUniqueWithoutUserInput = {
    where: PasskeyChallengeWhereUniqueInput
    data: XOR<PasskeyChallengeUpdateWithoutUserInput, PasskeyChallengeUncheckedUpdateWithoutUserInput>
  }

  export type PasskeyChallengeUpdateManyWithWhereWithoutUserInput = {
    where: PasskeyChallengeScalarWhereInput
    data: XOR<PasskeyChallengeUpdateManyMutationInput, PasskeyChallengeUncheckedUpdateManyWithoutUserInput>
  }

  export type PasskeyChallengeScalarWhereInput = {
    AND?: PasskeyChallengeScalarWhereInput | PasskeyChallengeScalarWhereInput[]
    OR?: PasskeyChallengeScalarWhereInput[]
    NOT?: PasskeyChallengeScalarWhereInput | PasskeyChallengeScalarWhereInput[]
    id?: UuidFilter<"PasskeyChallenge"> | string
    userId?: UuidNullableFilter<"PasskeyChallenge"> | string | null
    challenge?: StringFilter<"PasskeyChallenge"> | string
    type?: StringFilter<"PasskeyChallenge"> | string
    expiresAt?: DateTimeFilter<"PasskeyChallenge"> | Date | string
    createdAt?: DateTimeFilter<"PasskeyChallenge"> | Date | string
  }

  export type EmailOtpUpsertWithWhereUniqueWithoutUserInput = {
    where: EmailOtpWhereUniqueInput
    update: XOR<EmailOtpUpdateWithoutUserInput, EmailOtpUncheckedUpdateWithoutUserInput>
    create: XOR<EmailOtpCreateWithoutUserInput, EmailOtpUncheckedCreateWithoutUserInput>
  }

  export type EmailOtpUpdateWithWhereUniqueWithoutUserInput = {
    where: EmailOtpWhereUniqueInput
    data: XOR<EmailOtpUpdateWithoutUserInput, EmailOtpUncheckedUpdateWithoutUserInput>
  }

  export type EmailOtpUpdateManyWithWhereWithoutUserInput = {
    where: EmailOtpScalarWhereInput
    data: XOR<EmailOtpUpdateManyMutationInput, EmailOtpUncheckedUpdateManyWithoutUserInput>
  }

  export type EmailOtpScalarWhereInput = {
    AND?: EmailOtpScalarWhereInput | EmailOtpScalarWhereInput[]
    OR?: EmailOtpScalarWhereInput[]
    NOT?: EmailOtpScalarWhereInput | EmailOtpScalarWhereInput[]
    id?: UuidFilter<"EmailOtp"> | string
    userId?: UuidFilter<"EmailOtp"> | string
    codeHash?: StringFilter<"EmailOtp"> | string
    expiresAt?: DateTimeFilter<"EmailOtp"> | Date | string
    attempts?: IntFilter<"EmailOtp"> | number
    createdAt?: DateTimeFilter<"EmailOtp"> | Date | string
  }

  export type UsernameChangeUpsertWithWhereUniqueWithoutUserInput = {
    where: UsernameChangeWhereUniqueInput
    update: XOR<UsernameChangeUpdateWithoutUserInput, UsernameChangeUncheckedUpdateWithoutUserInput>
    create: XOR<UsernameChangeCreateWithoutUserInput, UsernameChangeUncheckedCreateWithoutUserInput>
  }

  export type UsernameChangeUpdateWithWhereUniqueWithoutUserInput = {
    where: UsernameChangeWhereUniqueInput
    data: XOR<UsernameChangeUpdateWithoutUserInput, UsernameChangeUncheckedUpdateWithoutUserInput>
  }

  export type UsernameChangeUpdateManyWithWhereWithoutUserInput = {
    where: UsernameChangeScalarWhereInput
    data: XOR<UsernameChangeUpdateManyMutationInput, UsernameChangeUncheckedUpdateManyWithoutUserInput>
  }

  export type UsernameChangeScalarWhereInput = {
    AND?: UsernameChangeScalarWhereInput | UsernameChangeScalarWhereInput[]
    OR?: UsernameChangeScalarWhereInput[]
    NOT?: UsernameChangeScalarWhereInput | UsernameChangeScalarWhereInput[]
    id?: UuidFilter<"UsernameChange"> | string
    userId?: UuidFilter<"UsernameChange"> | string
    previousUsername?: StringFilter<"UsernameChange"> | string
    newUsername?: StringFilter<"UsernameChange"> | string
    changedAt?: DateTimeFilter<"UsernameChange"> | Date | string
  }

  export type UserCreateWithoutUsernameChangesInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialCreateNestedOneWithoutUserInput
    sessions?: SessionCreateNestedManyWithoutUserInput
    totpCredential?: TotpCredentialCreateNestedOneWithoutUserInput
    oauthAccounts?: OAuthAccountCreateNestedManyWithoutUserInput
    passkeyCredentials?: PasskeyCredentialCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutUsernameChangesInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialUncheckedCreateNestedOneWithoutUserInput
    sessions?: SessionUncheckedCreateNestedManyWithoutUserInput
    totpCredential?: TotpCredentialUncheckedCreateNestedOneWithoutUserInput
    oauthAccounts?: OAuthAccountUncheckedCreateNestedManyWithoutUserInput
    passkeyCredentials?: PasskeyCredentialUncheckedCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeUncheckedCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutUsernameChangesInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutUsernameChangesInput, UserUncheckedCreateWithoutUsernameChangesInput>
  }

  export type UserUpsertWithoutUsernameChangesInput = {
    update: XOR<UserUpdateWithoutUsernameChangesInput, UserUncheckedUpdateWithoutUsernameChangesInput>
    create: XOR<UserCreateWithoutUsernameChangesInput, UserUncheckedCreateWithoutUsernameChangesInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutUsernameChangesInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutUsernameChangesInput, UserUncheckedUpdateWithoutUsernameChangesInput>
  }

  export type UserUpdateWithoutUsernameChangesInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUpdateOneWithoutUserNestedInput
    sessions?: SessionUpdateManyWithoutUserNestedInput
    totpCredential?: TotpCredentialUpdateOneWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUpdateManyWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutUsernameChangesInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUncheckedUpdateOneWithoutUserNestedInput
    sessions?: SessionUncheckedUpdateManyWithoutUserNestedInput
    totpCredential?: TotpCredentialUncheckedUpdateOneWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUncheckedUpdateManyWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUncheckedUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUncheckedUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserCreateWithoutEmailOtpsInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialCreateNestedOneWithoutUserInput
    sessions?: SessionCreateNestedManyWithoutUserInput
    totpCredential?: TotpCredentialCreateNestedOneWithoutUserInput
    oauthAccounts?: OAuthAccountCreateNestedManyWithoutUserInput
    passkeyCredentials?: PasskeyCredentialCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutEmailOtpsInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialUncheckedCreateNestedOneWithoutUserInput
    sessions?: SessionUncheckedCreateNestedManyWithoutUserInput
    totpCredential?: TotpCredentialUncheckedCreateNestedOneWithoutUserInput
    oauthAccounts?: OAuthAccountUncheckedCreateNestedManyWithoutUserInput
    passkeyCredentials?: PasskeyCredentialUncheckedCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeUncheckedCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutEmailOtpsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutEmailOtpsInput, UserUncheckedCreateWithoutEmailOtpsInput>
  }

  export type UserUpsertWithoutEmailOtpsInput = {
    update: XOR<UserUpdateWithoutEmailOtpsInput, UserUncheckedUpdateWithoutEmailOtpsInput>
    create: XOR<UserCreateWithoutEmailOtpsInput, UserUncheckedCreateWithoutEmailOtpsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutEmailOtpsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutEmailOtpsInput, UserUncheckedUpdateWithoutEmailOtpsInput>
  }

  export type UserUpdateWithoutEmailOtpsInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUpdateOneWithoutUserNestedInput
    sessions?: SessionUpdateManyWithoutUserNestedInput
    totpCredential?: TotpCredentialUpdateOneWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUpdateManyWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutEmailOtpsInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUncheckedUpdateOneWithoutUserNestedInput
    sessions?: SessionUncheckedUpdateManyWithoutUserNestedInput
    totpCredential?: TotpCredentialUncheckedUpdateOneWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUncheckedUpdateManyWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUncheckedUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUncheckedUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserCreateWithoutTotpCredentialInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialCreateNestedOneWithoutUserInput
    sessions?: SessionCreateNestedManyWithoutUserInput
    oauthAccounts?: OAuthAccountCreateNestedManyWithoutUserInput
    passkeyCredentials?: PasskeyCredentialCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutTotpCredentialInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialUncheckedCreateNestedOneWithoutUserInput
    sessions?: SessionUncheckedCreateNestedManyWithoutUserInput
    oauthAccounts?: OAuthAccountUncheckedCreateNestedManyWithoutUserInput
    passkeyCredentials?: PasskeyCredentialUncheckedCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeUncheckedCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpUncheckedCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutTotpCredentialInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutTotpCredentialInput, UserUncheckedCreateWithoutTotpCredentialInput>
  }

  export type UserUpsertWithoutTotpCredentialInput = {
    update: XOR<UserUpdateWithoutTotpCredentialInput, UserUncheckedUpdateWithoutTotpCredentialInput>
    create: XOR<UserCreateWithoutTotpCredentialInput, UserUncheckedCreateWithoutTotpCredentialInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutTotpCredentialInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutTotpCredentialInput, UserUncheckedUpdateWithoutTotpCredentialInput>
  }

  export type UserUpdateWithoutTotpCredentialInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUpdateOneWithoutUserNestedInput
    sessions?: SessionUpdateManyWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUpdateManyWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutTotpCredentialInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUncheckedUpdateOneWithoutUserNestedInput
    sessions?: SessionUncheckedUpdateManyWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUncheckedUpdateManyWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUncheckedUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUncheckedUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUncheckedUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserCreateWithoutPasswordCredentialInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    sessions?: SessionCreateNestedManyWithoutUserInput
    totpCredential?: TotpCredentialCreateNestedOneWithoutUserInput
    oauthAccounts?: OAuthAccountCreateNestedManyWithoutUserInput
    passkeyCredentials?: PasskeyCredentialCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutPasswordCredentialInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    sessions?: SessionUncheckedCreateNestedManyWithoutUserInput
    totpCredential?: TotpCredentialUncheckedCreateNestedOneWithoutUserInput
    oauthAccounts?: OAuthAccountUncheckedCreateNestedManyWithoutUserInput
    passkeyCredentials?: PasskeyCredentialUncheckedCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeUncheckedCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpUncheckedCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutPasswordCredentialInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutPasswordCredentialInput, UserUncheckedCreateWithoutPasswordCredentialInput>
  }

  export type UserUpsertWithoutPasswordCredentialInput = {
    update: XOR<UserUpdateWithoutPasswordCredentialInput, UserUncheckedUpdateWithoutPasswordCredentialInput>
    create: XOR<UserCreateWithoutPasswordCredentialInput, UserUncheckedCreateWithoutPasswordCredentialInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutPasswordCredentialInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutPasswordCredentialInput, UserUncheckedUpdateWithoutPasswordCredentialInput>
  }

  export type UserUpdateWithoutPasswordCredentialInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    sessions?: SessionUpdateManyWithoutUserNestedInput
    totpCredential?: TotpCredentialUpdateOneWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUpdateManyWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutPasswordCredentialInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    sessions?: SessionUncheckedUpdateManyWithoutUserNestedInput
    totpCredential?: TotpCredentialUncheckedUpdateOneWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUncheckedUpdateManyWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUncheckedUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUncheckedUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUncheckedUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserCreateWithoutSessionsInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialCreateNestedOneWithoutUserInput
    totpCredential?: TotpCredentialCreateNestedOneWithoutUserInput
    oauthAccounts?: OAuthAccountCreateNestedManyWithoutUserInput
    passkeyCredentials?: PasskeyCredentialCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutSessionsInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialUncheckedCreateNestedOneWithoutUserInput
    totpCredential?: TotpCredentialUncheckedCreateNestedOneWithoutUserInput
    oauthAccounts?: OAuthAccountUncheckedCreateNestedManyWithoutUserInput
    passkeyCredentials?: PasskeyCredentialUncheckedCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeUncheckedCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpUncheckedCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutSessionsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutSessionsInput, UserUncheckedCreateWithoutSessionsInput>
  }

  export type UserUpsertWithoutSessionsInput = {
    update: XOR<UserUpdateWithoutSessionsInput, UserUncheckedUpdateWithoutSessionsInput>
    create: XOR<UserCreateWithoutSessionsInput, UserUncheckedCreateWithoutSessionsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutSessionsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutSessionsInput, UserUncheckedUpdateWithoutSessionsInput>
  }

  export type UserUpdateWithoutSessionsInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUpdateOneWithoutUserNestedInput
    totpCredential?: TotpCredentialUpdateOneWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUpdateManyWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutSessionsInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUncheckedUpdateOneWithoutUserNestedInput
    totpCredential?: TotpCredentialUncheckedUpdateOneWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUncheckedUpdateManyWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUncheckedUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUncheckedUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUncheckedUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserCreateWithoutOauthAccountsInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialCreateNestedOneWithoutUserInput
    sessions?: SessionCreateNestedManyWithoutUserInput
    totpCredential?: TotpCredentialCreateNestedOneWithoutUserInput
    passkeyCredentials?: PasskeyCredentialCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutOauthAccountsInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialUncheckedCreateNestedOneWithoutUserInput
    sessions?: SessionUncheckedCreateNestedManyWithoutUserInput
    totpCredential?: TotpCredentialUncheckedCreateNestedOneWithoutUserInput
    passkeyCredentials?: PasskeyCredentialUncheckedCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeUncheckedCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpUncheckedCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutOauthAccountsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutOauthAccountsInput, UserUncheckedCreateWithoutOauthAccountsInput>
  }

  export type UserUpsertWithoutOauthAccountsInput = {
    update: XOR<UserUpdateWithoutOauthAccountsInput, UserUncheckedUpdateWithoutOauthAccountsInput>
    create: XOR<UserCreateWithoutOauthAccountsInput, UserUncheckedCreateWithoutOauthAccountsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutOauthAccountsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutOauthAccountsInput, UserUncheckedUpdateWithoutOauthAccountsInput>
  }

  export type UserUpdateWithoutOauthAccountsInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUpdateOneWithoutUserNestedInput
    sessions?: SessionUpdateManyWithoutUserNestedInput
    totpCredential?: TotpCredentialUpdateOneWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutOauthAccountsInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUncheckedUpdateOneWithoutUserNestedInput
    sessions?: SessionUncheckedUpdateManyWithoutUserNestedInput
    totpCredential?: TotpCredentialUncheckedUpdateOneWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUncheckedUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUncheckedUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUncheckedUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserCreateWithoutPasskeyCredentialsInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialCreateNestedOneWithoutUserInput
    sessions?: SessionCreateNestedManyWithoutUserInput
    totpCredential?: TotpCredentialCreateNestedOneWithoutUserInput
    oauthAccounts?: OAuthAccountCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutPasskeyCredentialsInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialUncheckedCreateNestedOneWithoutUserInput
    sessions?: SessionUncheckedCreateNestedManyWithoutUserInput
    totpCredential?: TotpCredentialUncheckedCreateNestedOneWithoutUserInput
    oauthAccounts?: OAuthAccountUncheckedCreateNestedManyWithoutUserInput
    passkeyChallenges?: PasskeyChallengeUncheckedCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpUncheckedCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutPasskeyCredentialsInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutPasskeyCredentialsInput, UserUncheckedCreateWithoutPasskeyCredentialsInput>
  }

  export type UserUpsertWithoutPasskeyCredentialsInput = {
    update: XOR<UserUpdateWithoutPasskeyCredentialsInput, UserUncheckedUpdateWithoutPasskeyCredentialsInput>
    create: XOR<UserCreateWithoutPasskeyCredentialsInput, UserUncheckedCreateWithoutPasskeyCredentialsInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutPasskeyCredentialsInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutPasskeyCredentialsInput, UserUncheckedUpdateWithoutPasskeyCredentialsInput>
  }

  export type UserUpdateWithoutPasskeyCredentialsInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUpdateOneWithoutUserNestedInput
    sessions?: SessionUpdateManyWithoutUserNestedInput
    totpCredential?: TotpCredentialUpdateOneWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutPasskeyCredentialsInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUncheckedUpdateOneWithoutUserNestedInput
    sessions?: SessionUncheckedUpdateManyWithoutUserNestedInput
    totpCredential?: TotpCredentialUncheckedUpdateOneWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUncheckedUpdateManyWithoutUserNestedInput
    passkeyChallenges?: PasskeyChallengeUncheckedUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUncheckedUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUncheckedUpdateManyWithoutUserNestedInput
  }

  export type UserCreateWithoutPasskeyChallengesInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialCreateNestedOneWithoutUserInput
    sessions?: SessionCreateNestedManyWithoutUserInput
    totpCredential?: TotpCredentialCreateNestedOneWithoutUserInput
    oauthAccounts?: OAuthAccountCreateNestedManyWithoutUserInput
    passkeyCredentials?: PasskeyCredentialCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeCreateNestedManyWithoutUserInput
  }

  export type UserUncheckedCreateWithoutPasskeyChallengesInput = {
    id?: string
    username: string
    accountType?: $Enums.AccountType
    name?: string | null
    email?: string | null
    emailVerified?: boolean
    dob?: Date | string | null
    birthDate?: Date | string | null
    passwordHash?: string | null
    googleId?: string | null
    expiresAt?: Date | string | null
    lat?: number | null
    lng?: number | null
    locationUpdatedAt?: Date | string | null
    showNearby?: boolean
    showActivityStatus?: boolean
    lastActiveAt?: Date | string | null
    status?: string
    createdAt?: Date | string
    updatedAt?: Date | string
    passwordCredential?: PasswordCredentialUncheckedCreateNestedOneWithoutUserInput
    sessions?: SessionUncheckedCreateNestedManyWithoutUserInput
    totpCredential?: TotpCredentialUncheckedCreateNestedOneWithoutUserInput
    oauthAccounts?: OAuthAccountUncheckedCreateNestedManyWithoutUserInput
    passkeyCredentials?: PasskeyCredentialUncheckedCreateNestedManyWithoutUserInput
    emailOtps?: EmailOtpUncheckedCreateNestedManyWithoutUserInput
    usernameChanges?: UsernameChangeUncheckedCreateNestedManyWithoutUserInput
  }

  export type UserCreateOrConnectWithoutPasskeyChallengesInput = {
    where: UserWhereUniqueInput
    create: XOR<UserCreateWithoutPasskeyChallengesInput, UserUncheckedCreateWithoutPasskeyChallengesInput>
  }

  export type UserUpsertWithoutPasskeyChallengesInput = {
    update: XOR<UserUpdateWithoutPasskeyChallengesInput, UserUncheckedUpdateWithoutPasskeyChallengesInput>
    create: XOR<UserCreateWithoutPasskeyChallengesInput, UserUncheckedCreateWithoutPasskeyChallengesInput>
    where?: UserWhereInput
  }

  export type UserUpdateToOneWithWhereWithoutPasskeyChallengesInput = {
    where?: UserWhereInput
    data: XOR<UserUpdateWithoutPasskeyChallengesInput, UserUncheckedUpdateWithoutPasskeyChallengesInput>
  }

  export type UserUpdateWithoutPasskeyChallengesInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUpdateOneWithoutUserNestedInput
    sessions?: SessionUpdateManyWithoutUserNestedInput
    totpCredential?: TotpCredentialUpdateOneWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUpdateManyWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUpdateManyWithoutUserNestedInput
  }

  export type UserUncheckedUpdateWithoutPasskeyChallengesInput = {
    id?: StringFieldUpdateOperationsInput | string
    username?: StringFieldUpdateOperationsInput | string
    accountType?: EnumAccountTypeFieldUpdateOperationsInput | $Enums.AccountType
    name?: NullableStringFieldUpdateOperationsInput | string | null
    email?: NullableStringFieldUpdateOperationsInput | string | null
    emailVerified?: BoolFieldUpdateOperationsInput | boolean
    dob?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    birthDate?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    passwordHash?: NullableStringFieldUpdateOperationsInput | string | null
    googleId?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    lat?: NullableFloatFieldUpdateOperationsInput | number | null
    lng?: NullableFloatFieldUpdateOperationsInput | number | null
    locationUpdatedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    showNearby?: BoolFieldUpdateOperationsInput | boolean
    showActivityStatus?: BoolFieldUpdateOperationsInput | boolean
    lastActiveAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    passwordCredential?: PasswordCredentialUncheckedUpdateOneWithoutUserNestedInput
    sessions?: SessionUncheckedUpdateManyWithoutUserNestedInput
    totpCredential?: TotpCredentialUncheckedUpdateOneWithoutUserNestedInput
    oauthAccounts?: OAuthAccountUncheckedUpdateManyWithoutUserNestedInput
    passkeyCredentials?: PasskeyCredentialUncheckedUpdateManyWithoutUserNestedInput
    emailOtps?: EmailOtpUncheckedUpdateManyWithoutUserNestedInput
    usernameChanges?: UsernameChangeUncheckedUpdateManyWithoutUserNestedInput
  }

  export type SessionCreateManyUserInput = {
    id?: string
    refreshTokenHash: string
    familyId: string
    lastActiveAt?: Date | string
    userAgent?: string | null
    ip?: string | null
    expiresAt: Date | string
    revokedAt?: Date | string | null
    createdAt?: Date | string
  }

  export type OAuthAccountCreateManyUserInput = {
    id?: string
    provider: string
    providerAccountId: string
    email: string
    createdAt?: Date | string
  }

  export type PasskeyCredentialCreateManyUserInput = {
    id?: string
    credentialId: string
    publicKey: string
    counter?: number
    deviceName?: string | null
    createdAt?: Date | string
  }

  export type PasskeyChallengeCreateManyUserInput = {
    id?: string
    challenge: string
    type: string
    expiresAt: Date | string
    createdAt?: Date | string
  }

  export type EmailOtpCreateManyUserInput = {
    id?: string
    codeHash: string
    expiresAt: Date | string
    attempts?: number
    createdAt?: Date | string
  }

  export type UsernameChangeCreateManyUserInput = {
    id?: string
    previousUsername: string
    newUsername: string
    changedAt?: Date | string
  }

  export type SessionUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    refreshTokenHash?: StringFieldUpdateOperationsInput | string
    familyId?: StringFieldUpdateOperationsInput | string
    lastActiveAt?: DateTimeFieldUpdateOperationsInput | Date | string
    userAgent?: NullableStringFieldUpdateOperationsInput | string | null
    ip?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    revokedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SessionUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    refreshTokenHash?: StringFieldUpdateOperationsInput | string
    familyId?: StringFieldUpdateOperationsInput | string
    lastActiveAt?: DateTimeFieldUpdateOperationsInput | Date | string
    userAgent?: NullableStringFieldUpdateOperationsInput | string | null
    ip?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    revokedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SessionUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    refreshTokenHash?: StringFieldUpdateOperationsInput | string
    familyId?: StringFieldUpdateOperationsInput | string
    lastActiveAt?: DateTimeFieldUpdateOperationsInput | Date | string
    userAgent?: NullableStringFieldUpdateOperationsInput | string | null
    ip?: NullableStringFieldUpdateOperationsInput | string | null
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    revokedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OAuthAccountUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    provider?: StringFieldUpdateOperationsInput | string
    providerAccountId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OAuthAccountUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    provider?: StringFieldUpdateOperationsInput | string
    providerAccountId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type OAuthAccountUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    provider?: StringFieldUpdateOperationsInput | string
    providerAccountId?: StringFieldUpdateOperationsInput | string
    email?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasskeyCredentialUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    credentialId?: StringFieldUpdateOperationsInput | string
    publicKey?: StringFieldUpdateOperationsInput | string
    counter?: IntFieldUpdateOperationsInput | number
    deviceName?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasskeyCredentialUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    credentialId?: StringFieldUpdateOperationsInput | string
    publicKey?: StringFieldUpdateOperationsInput | string
    counter?: IntFieldUpdateOperationsInput | number
    deviceName?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasskeyCredentialUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    credentialId?: StringFieldUpdateOperationsInput | string
    publicKey?: StringFieldUpdateOperationsInput | string
    counter?: IntFieldUpdateOperationsInput | number
    deviceName?: NullableStringFieldUpdateOperationsInput | string | null
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasskeyChallengeUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    challenge?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasskeyChallengeUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    challenge?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PasskeyChallengeUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    challenge?: StringFieldUpdateOperationsInput | string
    type?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailOtpUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    codeHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    attempts?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailOtpUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    codeHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    attempts?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type EmailOtpUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    codeHash?: StringFieldUpdateOperationsInput | string
    expiresAt?: DateTimeFieldUpdateOperationsInput | Date | string
    attempts?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UsernameChangeUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    previousUsername?: StringFieldUpdateOperationsInput | string
    newUsername?: StringFieldUpdateOperationsInput | string
    changedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UsernameChangeUncheckedUpdateWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    previousUsername?: StringFieldUpdateOperationsInput | string
    newUsername?: StringFieldUpdateOperationsInput | string
    changedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type UsernameChangeUncheckedUpdateManyWithoutUserInput = {
    id?: StringFieldUpdateOperationsInput | string
    previousUsername?: StringFieldUpdateOperationsInput | string
    newUsername?: StringFieldUpdateOperationsInput | string
    changedAt?: DateTimeFieldUpdateOperationsInput | Date | string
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