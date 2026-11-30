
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
 * Model GameMatch
 * 
 */
export type GameMatch = $Result.DefaultSelection<Prisma.$GameMatchPayload>
/**
 * Model GameParticipant
 * 
 */
export type GameParticipant = $Result.DefaultSelection<Prisma.$GameParticipantPayload>
/**
 * Model GameMove
 * 
 */
export type GameMove = $Result.DefaultSelection<Prisma.$GameMovePayload>
/**
 * Model PlayerRating
 * 
 */
export type PlayerRating = $Result.DefaultSelection<Prisma.$PlayerRatingPayload>
/**
 * Model OutboxEvent
 * 
 */
export type OutboxEvent = $Result.DefaultSelection<Prisma.$OutboxEventPayload>
/**
 * Model GameOperation
 * 
 */
export type GameOperation = $Result.DefaultSelection<Prisma.$GameOperationPayload>
/**
 * Model PlayRunSession
 * 
 */
export type PlayRunSession = $Result.DefaultSelection<Prisma.$PlayRunSessionPayload>
/**
 * Model PlayWeeklyStanding
 * 
 */
export type PlayWeeklyStanding = $Result.DefaultSelection<Prisma.$PlayWeeklyStandingPayload>
/**
 * Model PlayRoom
 * 
 */
export type PlayRoom = $Result.DefaultSelection<Prisma.$PlayRoomPayload>
/**
 * Model PlayInvite
 * 
 */
export type PlayInvite = $Result.DefaultSelection<Prisma.$PlayInvitePayload>

/**
 * ##  Prisma Client ʲˢ
 *
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient()
 * // Fetch zero or more GameMatches
 * const gameMatches = await prisma.gameMatch.findMany()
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
   * // Fetch zero or more GameMatches
   * const gameMatches = await prisma.gameMatch.findMany()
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
   * `prisma.gameMatch`: Exposes CRUD operations for the **GameMatch** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more GameMatches
    * const gameMatches = await prisma.gameMatch.findMany()
    * ```
    */
  get gameMatch(): Prisma.GameMatchDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.gameParticipant`: Exposes CRUD operations for the **GameParticipant** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more GameParticipants
    * const gameParticipants = await prisma.gameParticipant.findMany()
    * ```
    */
  get gameParticipant(): Prisma.GameParticipantDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.gameMove`: Exposes CRUD operations for the **GameMove** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more GameMoves
    * const gameMoves = await prisma.gameMove.findMany()
    * ```
    */
  get gameMove(): Prisma.GameMoveDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.playerRating`: Exposes CRUD operations for the **PlayerRating** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more PlayerRatings
    * const playerRatings = await prisma.playerRating.findMany()
    * ```
    */
  get playerRating(): Prisma.PlayerRatingDelegate<ExtArgs, ClientOptions>;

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
   * `prisma.gameOperation`: Exposes CRUD operations for the **GameOperation** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more GameOperations
    * const gameOperations = await prisma.gameOperation.findMany()
    * ```
    */
  get gameOperation(): Prisma.GameOperationDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.playRunSession`: Exposes CRUD operations for the **PlayRunSession** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more PlayRunSessions
    * const playRunSessions = await prisma.playRunSession.findMany()
    * ```
    */
  get playRunSession(): Prisma.PlayRunSessionDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.playWeeklyStanding`: Exposes CRUD operations for the **PlayWeeklyStanding** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more PlayWeeklyStandings
    * const playWeeklyStandings = await prisma.playWeeklyStanding.findMany()
    * ```
    */
  get playWeeklyStanding(): Prisma.PlayWeeklyStandingDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.playRoom`: Exposes CRUD operations for the **PlayRoom** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more PlayRooms
    * const playRooms = await prisma.playRoom.findMany()
    * ```
    */
  get playRoom(): Prisma.PlayRoomDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.playInvite`: Exposes CRUD operations for the **PlayInvite** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more PlayInvites
    * const playInvites = await prisma.playInvite.findMany()
    * ```
    */
  get playInvite(): Prisma.PlayInviteDelegate<ExtArgs, ClientOptions>;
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
    GameMatch: 'GameMatch',
    GameParticipant: 'GameParticipant',
    GameMove: 'GameMove',
    PlayerRating: 'PlayerRating',
    OutboxEvent: 'OutboxEvent',
    GameOperation: 'GameOperation',
    PlayRunSession: 'PlayRunSession',
    PlayWeeklyStanding: 'PlayWeeklyStanding',
    PlayRoom: 'PlayRoom',
    PlayInvite: 'PlayInvite'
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
      modelProps: "gameMatch" | "gameParticipant" | "gameMove" | "playerRating" | "outboxEvent" | "gameOperation" | "playRunSession" | "playWeeklyStanding" | "playRoom" | "playInvite"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      GameMatch: {
        payload: Prisma.$GameMatchPayload<ExtArgs>
        fields: Prisma.GameMatchFieldRefs
        operations: {
          findUnique: {
            args: Prisma.GameMatchFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMatchPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.GameMatchFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMatchPayload>
          }
          findFirst: {
            args: Prisma.GameMatchFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMatchPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.GameMatchFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMatchPayload>
          }
          findMany: {
            args: Prisma.GameMatchFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMatchPayload>[]
          }
          create: {
            args: Prisma.GameMatchCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMatchPayload>
          }
          createMany: {
            args: Prisma.GameMatchCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.GameMatchCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMatchPayload>[]
          }
          delete: {
            args: Prisma.GameMatchDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMatchPayload>
          }
          update: {
            args: Prisma.GameMatchUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMatchPayload>
          }
          deleteMany: {
            args: Prisma.GameMatchDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.GameMatchUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.GameMatchUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMatchPayload>[]
          }
          upsert: {
            args: Prisma.GameMatchUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMatchPayload>
          }
          aggregate: {
            args: Prisma.GameMatchAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateGameMatch>
          }
          groupBy: {
            args: Prisma.GameMatchGroupByArgs<ExtArgs>
            result: $Utils.Optional<GameMatchGroupByOutputType>[]
          }
          count: {
            args: Prisma.GameMatchCountArgs<ExtArgs>
            result: $Utils.Optional<GameMatchCountAggregateOutputType> | number
          }
        }
      }
      GameParticipant: {
        payload: Prisma.$GameParticipantPayload<ExtArgs>
        fields: Prisma.GameParticipantFieldRefs
        operations: {
          findUnique: {
            args: Prisma.GameParticipantFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameParticipantPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.GameParticipantFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameParticipantPayload>
          }
          findFirst: {
            args: Prisma.GameParticipantFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameParticipantPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.GameParticipantFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameParticipantPayload>
          }
          findMany: {
            args: Prisma.GameParticipantFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameParticipantPayload>[]
          }
          create: {
            args: Prisma.GameParticipantCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameParticipantPayload>
          }
          createMany: {
            args: Prisma.GameParticipantCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.GameParticipantCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameParticipantPayload>[]
          }
          delete: {
            args: Prisma.GameParticipantDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameParticipantPayload>
          }
          update: {
            args: Prisma.GameParticipantUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameParticipantPayload>
          }
          deleteMany: {
            args: Prisma.GameParticipantDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.GameParticipantUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.GameParticipantUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameParticipantPayload>[]
          }
          upsert: {
            args: Prisma.GameParticipantUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameParticipantPayload>
          }
          aggregate: {
            args: Prisma.GameParticipantAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateGameParticipant>
          }
          groupBy: {
            args: Prisma.GameParticipantGroupByArgs<ExtArgs>
            result: $Utils.Optional<GameParticipantGroupByOutputType>[]
          }
          count: {
            args: Prisma.GameParticipantCountArgs<ExtArgs>
            result: $Utils.Optional<GameParticipantCountAggregateOutputType> | number
          }
        }
      }
      GameMove: {
        payload: Prisma.$GameMovePayload<ExtArgs>
        fields: Prisma.GameMoveFieldRefs
        operations: {
          findUnique: {
            args: Prisma.GameMoveFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMovePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.GameMoveFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMovePayload>
          }
          findFirst: {
            args: Prisma.GameMoveFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMovePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.GameMoveFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMovePayload>
          }
          findMany: {
            args: Prisma.GameMoveFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMovePayload>[]
          }
          create: {
            args: Prisma.GameMoveCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMovePayload>
          }
          createMany: {
            args: Prisma.GameMoveCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.GameMoveCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMovePayload>[]
          }
          delete: {
            args: Prisma.GameMoveDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMovePayload>
          }
          update: {
            args: Prisma.GameMoveUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMovePayload>
          }
          deleteMany: {
            args: Prisma.GameMoveDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.GameMoveUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.GameMoveUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMovePayload>[]
          }
          upsert: {
            args: Prisma.GameMoveUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameMovePayload>
          }
          aggregate: {
            args: Prisma.GameMoveAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateGameMove>
          }
          groupBy: {
            args: Prisma.GameMoveGroupByArgs<ExtArgs>
            result: $Utils.Optional<GameMoveGroupByOutputType>[]
          }
          count: {
            args: Prisma.GameMoveCountArgs<ExtArgs>
            result: $Utils.Optional<GameMoveCountAggregateOutputType> | number
          }
        }
      }
      PlayerRating: {
        payload: Prisma.$PlayerRatingPayload<ExtArgs>
        fields: Prisma.PlayerRatingFieldRefs
        operations: {
          findUnique: {
            args: Prisma.PlayerRatingFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayerRatingPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.PlayerRatingFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayerRatingPayload>
          }
          findFirst: {
            args: Prisma.PlayerRatingFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayerRatingPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.PlayerRatingFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayerRatingPayload>
          }
          findMany: {
            args: Prisma.PlayerRatingFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayerRatingPayload>[]
          }
          create: {
            args: Prisma.PlayerRatingCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayerRatingPayload>
          }
          createMany: {
            args: Prisma.PlayerRatingCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.PlayerRatingCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayerRatingPayload>[]
          }
          delete: {
            args: Prisma.PlayerRatingDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayerRatingPayload>
          }
          update: {
            args: Prisma.PlayerRatingUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayerRatingPayload>
          }
          deleteMany: {
            args: Prisma.PlayerRatingDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.PlayerRatingUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.PlayerRatingUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayerRatingPayload>[]
          }
          upsert: {
            args: Prisma.PlayerRatingUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayerRatingPayload>
          }
          aggregate: {
            args: Prisma.PlayerRatingAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregatePlayerRating>
          }
          groupBy: {
            args: Prisma.PlayerRatingGroupByArgs<ExtArgs>
            result: $Utils.Optional<PlayerRatingGroupByOutputType>[]
          }
          count: {
            args: Prisma.PlayerRatingCountArgs<ExtArgs>
            result: $Utils.Optional<PlayerRatingCountAggregateOutputType> | number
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
      GameOperation: {
        payload: Prisma.$GameOperationPayload<ExtArgs>
        fields: Prisma.GameOperationFieldRefs
        operations: {
          findUnique: {
            args: Prisma.GameOperationFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameOperationPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.GameOperationFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameOperationPayload>
          }
          findFirst: {
            args: Prisma.GameOperationFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameOperationPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.GameOperationFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameOperationPayload>
          }
          findMany: {
            args: Prisma.GameOperationFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameOperationPayload>[]
          }
          create: {
            args: Prisma.GameOperationCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameOperationPayload>
          }
          createMany: {
            args: Prisma.GameOperationCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.GameOperationCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameOperationPayload>[]
          }
          delete: {
            args: Prisma.GameOperationDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameOperationPayload>
          }
          update: {
            args: Prisma.GameOperationUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameOperationPayload>
          }
          deleteMany: {
            args: Prisma.GameOperationDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.GameOperationUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.GameOperationUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameOperationPayload>[]
          }
          upsert: {
            args: Prisma.GameOperationUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$GameOperationPayload>
          }
          aggregate: {
            args: Prisma.GameOperationAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateGameOperation>
          }
          groupBy: {
            args: Prisma.GameOperationGroupByArgs<ExtArgs>
            result: $Utils.Optional<GameOperationGroupByOutputType>[]
          }
          count: {
            args: Prisma.GameOperationCountArgs<ExtArgs>
            result: $Utils.Optional<GameOperationCountAggregateOutputType> | number
          }
        }
      }
      PlayRunSession: {
        payload: Prisma.$PlayRunSessionPayload<ExtArgs>
        fields: Prisma.PlayRunSessionFieldRefs
        operations: {
          findUnique: {
            args: Prisma.PlayRunSessionFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRunSessionPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.PlayRunSessionFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRunSessionPayload>
          }
          findFirst: {
            args: Prisma.PlayRunSessionFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRunSessionPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.PlayRunSessionFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRunSessionPayload>
          }
          findMany: {
            args: Prisma.PlayRunSessionFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRunSessionPayload>[]
          }
          create: {
            args: Prisma.PlayRunSessionCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRunSessionPayload>
          }
          createMany: {
            args: Prisma.PlayRunSessionCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.PlayRunSessionCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRunSessionPayload>[]
          }
          delete: {
            args: Prisma.PlayRunSessionDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRunSessionPayload>
          }
          update: {
            args: Prisma.PlayRunSessionUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRunSessionPayload>
          }
          deleteMany: {
            args: Prisma.PlayRunSessionDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.PlayRunSessionUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.PlayRunSessionUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRunSessionPayload>[]
          }
          upsert: {
            args: Prisma.PlayRunSessionUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRunSessionPayload>
          }
          aggregate: {
            args: Prisma.PlayRunSessionAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregatePlayRunSession>
          }
          groupBy: {
            args: Prisma.PlayRunSessionGroupByArgs<ExtArgs>
            result: $Utils.Optional<PlayRunSessionGroupByOutputType>[]
          }
          count: {
            args: Prisma.PlayRunSessionCountArgs<ExtArgs>
            result: $Utils.Optional<PlayRunSessionCountAggregateOutputType> | number
          }
        }
      }
      PlayWeeklyStanding: {
        payload: Prisma.$PlayWeeklyStandingPayload<ExtArgs>
        fields: Prisma.PlayWeeklyStandingFieldRefs
        operations: {
          findUnique: {
            args: Prisma.PlayWeeklyStandingFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayWeeklyStandingPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.PlayWeeklyStandingFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayWeeklyStandingPayload>
          }
          findFirst: {
            args: Prisma.PlayWeeklyStandingFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayWeeklyStandingPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.PlayWeeklyStandingFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayWeeklyStandingPayload>
          }
          findMany: {
            args: Prisma.PlayWeeklyStandingFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayWeeklyStandingPayload>[]
          }
          create: {
            args: Prisma.PlayWeeklyStandingCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayWeeklyStandingPayload>
          }
          createMany: {
            args: Prisma.PlayWeeklyStandingCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.PlayWeeklyStandingCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayWeeklyStandingPayload>[]
          }
          delete: {
            args: Prisma.PlayWeeklyStandingDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayWeeklyStandingPayload>
          }
          update: {
            args: Prisma.PlayWeeklyStandingUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayWeeklyStandingPayload>
          }
          deleteMany: {
            args: Prisma.PlayWeeklyStandingDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.PlayWeeklyStandingUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.PlayWeeklyStandingUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayWeeklyStandingPayload>[]
          }
          upsert: {
            args: Prisma.PlayWeeklyStandingUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayWeeklyStandingPayload>
          }
          aggregate: {
            args: Prisma.PlayWeeklyStandingAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregatePlayWeeklyStanding>
          }
          groupBy: {
            args: Prisma.PlayWeeklyStandingGroupByArgs<ExtArgs>
            result: $Utils.Optional<PlayWeeklyStandingGroupByOutputType>[]
          }
          count: {
            args: Prisma.PlayWeeklyStandingCountArgs<ExtArgs>
            result: $Utils.Optional<PlayWeeklyStandingCountAggregateOutputType> | number
          }
        }
      }
      PlayRoom: {
        payload: Prisma.$PlayRoomPayload<ExtArgs>
        fields: Prisma.PlayRoomFieldRefs
        operations: {
          findUnique: {
            args: Prisma.PlayRoomFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRoomPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.PlayRoomFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRoomPayload>
          }
          findFirst: {
            args: Prisma.PlayRoomFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRoomPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.PlayRoomFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRoomPayload>
          }
          findMany: {
            args: Prisma.PlayRoomFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRoomPayload>[]
          }
          create: {
            args: Prisma.PlayRoomCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRoomPayload>
          }
          createMany: {
            args: Prisma.PlayRoomCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.PlayRoomCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRoomPayload>[]
          }
          delete: {
            args: Prisma.PlayRoomDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRoomPayload>
          }
          update: {
            args: Prisma.PlayRoomUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRoomPayload>
          }
          deleteMany: {
            args: Prisma.PlayRoomDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.PlayRoomUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.PlayRoomUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRoomPayload>[]
          }
          upsert: {
            args: Prisma.PlayRoomUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayRoomPayload>
          }
          aggregate: {
            args: Prisma.PlayRoomAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregatePlayRoom>
          }
          groupBy: {
            args: Prisma.PlayRoomGroupByArgs<ExtArgs>
            result: $Utils.Optional<PlayRoomGroupByOutputType>[]
          }
          count: {
            args: Prisma.PlayRoomCountArgs<ExtArgs>
            result: $Utils.Optional<PlayRoomCountAggregateOutputType> | number
          }
        }
      }
      PlayInvite: {
        payload: Prisma.$PlayInvitePayload<ExtArgs>
        fields: Prisma.PlayInviteFieldRefs
        operations: {
          findUnique: {
            args: Prisma.PlayInviteFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayInvitePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.PlayInviteFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayInvitePayload>
          }
          findFirst: {
            args: Prisma.PlayInviteFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayInvitePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.PlayInviteFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayInvitePayload>
          }
          findMany: {
            args: Prisma.PlayInviteFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayInvitePayload>[]
          }
          create: {
            args: Prisma.PlayInviteCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayInvitePayload>
          }
          createMany: {
            args: Prisma.PlayInviteCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.PlayInviteCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayInvitePayload>[]
          }
          delete: {
            args: Prisma.PlayInviteDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayInvitePayload>
          }
          update: {
            args: Prisma.PlayInviteUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayInvitePayload>
          }
          deleteMany: {
            args: Prisma.PlayInviteDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.PlayInviteUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.PlayInviteUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayInvitePayload>[]
          }
          upsert: {
            args: Prisma.PlayInviteUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$PlayInvitePayload>
          }
          aggregate: {
            args: Prisma.PlayInviteAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregatePlayInvite>
          }
          groupBy: {
            args: Prisma.PlayInviteGroupByArgs<ExtArgs>
            result: $Utils.Optional<PlayInviteGroupByOutputType>[]
          }
          count: {
            args: Prisma.PlayInviteCountArgs<ExtArgs>
            result: $Utils.Optional<PlayInviteCountAggregateOutputType> | number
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
    gameMatch?: GameMatchOmit
    gameParticipant?: GameParticipantOmit
    gameMove?: GameMoveOmit
    playerRating?: PlayerRatingOmit
    outboxEvent?: OutboxEventOmit
    gameOperation?: GameOperationOmit
    playRunSession?: PlayRunSessionOmit
    playWeeklyStanding?: PlayWeeklyStandingOmit
    playRoom?: PlayRoomOmit
    playInvite?: PlayInviteOmit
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
   * Count Type GameMatchCountOutputType
   */

  export type GameMatchCountOutputType = {
    players: number
    moves: number
  }

  export type GameMatchCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    players?: boolean | GameMatchCountOutputTypeCountPlayersArgs
    moves?: boolean | GameMatchCountOutputTypeCountMovesArgs
  }

  // Custom InputTypes
  /**
   * GameMatchCountOutputType without action
   */
  export type GameMatchCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMatchCountOutputType
     */
    select?: GameMatchCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * GameMatchCountOutputType without action
   */
  export type GameMatchCountOutputTypeCountPlayersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: GameParticipantWhereInput
  }

  /**
   * GameMatchCountOutputType without action
   */
  export type GameMatchCountOutputTypeCountMovesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: GameMoveWhereInput
  }


  /**
   * Count Type PlayRoomCountOutputType
   */

  export type PlayRoomCountOutputType = {
    invites: number
  }

  export type PlayRoomCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    invites?: boolean | PlayRoomCountOutputTypeCountInvitesArgs
  }

  // Custom InputTypes
  /**
   * PlayRoomCountOutputType without action
   */
  export type PlayRoomCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRoomCountOutputType
     */
    select?: PlayRoomCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * PlayRoomCountOutputType without action
   */
  export type PlayRoomCountOutputTypeCountInvitesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PlayInviteWhereInput
  }


  /**
   * Models
   */

  /**
   * Model GameMatch
   */

  export type AggregateGameMatch = {
    _count: GameMatchCountAggregateOutputType | null
    _avg: GameMatchAvgAggregateOutputType | null
    _sum: GameMatchSumAggregateOutputType | null
    _min: GameMatchMinAggregateOutputType | null
    _max: GameMatchMaxAggregateOutputType | null
  }

  export type GameMatchAvgAggregateOutputType = {
    turn: number | null
    eloDelta: number | null
  }

  export type GameMatchSumAggregateOutputType = {
    turn: number | null
    eloDelta: number | null
  }

  export type GameMatchMinAggregateOutputType = {
    id: string | null
    kind: string | null
    mode: string | null
    status: string | null
    creatorId: string | null
    winnerId: string | null
    rematchOfId: string | null
    turn: number | null
    eloDelta: number | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type GameMatchMaxAggregateOutputType = {
    id: string | null
    kind: string | null
    mode: string | null
    status: string | null
    creatorId: string | null
    winnerId: string | null
    rematchOfId: string | null
    turn: number | null
    eloDelta: number | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type GameMatchCountAggregateOutputType = {
    id: number
    kind: number
    mode: number
    status: number
    creatorId: number
    winnerId: number
    rematchOfId: number
    turn: number
    eloDelta: number
    state: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type GameMatchAvgAggregateInputType = {
    turn?: true
    eloDelta?: true
  }

  export type GameMatchSumAggregateInputType = {
    turn?: true
    eloDelta?: true
  }

  export type GameMatchMinAggregateInputType = {
    id?: true
    kind?: true
    mode?: true
    status?: true
    creatorId?: true
    winnerId?: true
    rematchOfId?: true
    turn?: true
    eloDelta?: true
    createdAt?: true
    updatedAt?: true
  }

  export type GameMatchMaxAggregateInputType = {
    id?: true
    kind?: true
    mode?: true
    status?: true
    creatorId?: true
    winnerId?: true
    rematchOfId?: true
    turn?: true
    eloDelta?: true
    createdAt?: true
    updatedAt?: true
  }

  export type GameMatchCountAggregateInputType = {
    id?: true
    kind?: true
    mode?: true
    status?: true
    creatorId?: true
    winnerId?: true
    rematchOfId?: true
    turn?: true
    eloDelta?: true
    state?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type GameMatchAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which GameMatch to aggregate.
     */
    where?: GameMatchWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameMatches to fetch.
     */
    orderBy?: GameMatchOrderByWithRelationInput | GameMatchOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: GameMatchWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameMatches from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameMatches.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned GameMatches
    **/
    _count?: true | GameMatchCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: GameMatchAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: GameMatchSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: GameMatchMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: GameMatchMaxAggregateInputType
  }

  export type GetGameMatchAggregateType<T extends GameMatchAggregateArgs> = {
        [P in keyof T & keyof AggregateGameMatch]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateGameMatch[P]>
      : GetScalarType<T[P], AggregateGameMatch[P]>
  }




  export type GameMatchGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: GameMatchWhereInput
    orderBy?: GameMatchOrderByWithAggregationInput | GameMatchOrderByWithAggregationInput[]
    by: GameMatchScalarFieldEnum[] | GameMatchScalarFieldEnum
    having?: GameMatchScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: GameMatchCountAggregateInputType | true
    _avg?: GameMatchAvgAggregateInputType
    _sum?: GameMatchSumAggregateInputType
    _min?: GameMatchMinAggregateInputType
    _max?: GameMatchMaxAggregateInputType
  }

  export type GameMatchGroupByOutputType = {
    id: string
    kind: string
    mode: string
    status: string
    creatorId: string
    winnerId: string | null
    rematchOfId: string | null
    turn: number
    eloDelta: number
    state: JsonValue
    createdAt: Date
    updatedAt: Date
    _count: GameMatchCountAggregateOutputType | null
    _avg: GameMatchAvgAggregateOutputType | null
    _sum: GameMatchSumAggregateOutputType | null
    _min: GameMatchMinAggregateOutputType | null
    _max: GameMatchMaxAggregateOutputType | null
  }

  type GetGameMatchGroupByPayload<T extends GameMatchGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<GameMatchGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof GameMatchGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], GameMatchGroupByOutputType[P]>
            : GetScalarType<T[P], GameMatchGroupByOutputType[P]>
        }
      >
    >


  export type GameMatchSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    kind?: boolean
    mode?: boolean
    status?: boolean
    creatorId?: boolean
    winnerId?: boolean
    rematchOfId?: boolean
    turn?: boolean
    eloDelta?: boolean
    state?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    players?: boolean | GameMatch$playersArgs<ExtArgs>
    moves?: boolean | GameMatch$movesArgs<ExtArgs>
    _count?: boolean | GameMatchCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["gameMatch"]>

  export type GameMatchSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    kind?: boolean
    mode?: boolean
    status?: boolean
    creatorId?: boolean
    winnerId?: boolean
    rematchOfId?: boolean
    turn?: boolean
    eloDelta?: boolean
    state?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["gameMatch"]>

  export type GameMatchSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    kind?: boolean
    mode?: boolean
    status?: boolean
    creatorId?: boolean
    winnerId?: boolean
    rematchOfId?: boolean
    turn?: boolean
    eloDelta?: boolean
    state?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["gameMatch"]>

  export type GameMatchSelectScalar = {
    id?: boolean
    kind?: boolean
    mode?: boolean
    status?: boolean
    creatorId?: boolean
    winnerId?: boolean
    rematchOfId?: boolean
    turn?: boolean
    eloDelta?: boolean
    state?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type GameMatchOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "kind" | "mode" | "status" | "creatorId" | "winnerId" | "rematchOfId" | "turn" | "eloDelta" | "state" | "createdAt" | "updatedAt", ExtArgs["result"]["gameMatch"]>
  export type GameMatchInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    players?: boolean | GameMatch$playersArgs<ExtArgs>
    moves?: boolean | GameMatch$movesArgs<ExtArgs>
    _count?: boolean | GameMatchCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type GameMatchIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type GameMatchIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $GameMatchPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "GameMatch"
    objects: {
      players: Prisma.$GameParticipantPayload<ExtArgs>[]
      moves: Prisma.$GameMovePayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      kind: string
      mode: string
      status: string
      creatorId: string
      winnerId: string | null
      rematchOfId: string | null
      turn: number
      eloDelta: number
      state: Prisma.JsonValue
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["gameMatch"]>
    composites: {}
  }

  type GameMatchGetPayload<S extends boolean | null | undefined | GameMatchDefaultArgs> = $Result.GetResult<Prisma.$GameMatchPayload, S>

  type GameMatchCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<GameMatchFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: GameMatchCountAggregateInputType | true
    }

  export interface GameMatchDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['GameMatch'], meta: { name: 'GameMatch' } }
    /**
     * Find zero or one GameMatch that matches the filter.
     * @param {GameMatchFindUniqueArgs} args - Arguments to find a GameMatch
     * @example
     * // Get one GameMatch
     * const gameMatch = await prisma.gameMatch.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends GameMatchFindUniqueArgs>(args: SelectSubset<T, GameMatchFindUniqueArgs<ExtArgs>>): Prisma__GameMatchClient<$Result.GetResult<Prisma.$GameMatchPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one GameMatch that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {GameMatchFindUniqueOrThrowArgs} args - Arguments to find a GameMatch
     * @example
     * // Get one GameMatch
     * const gameMatch = await prisma.gameMatch.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends GameMatchFindUniqueOrThrowArgs>(args: SelectSubset<T, GameMatchFindUniqueOrThrowArgs<ExtArgs>>): Prisma__GameMatchClient<$Result.GetResult<Prisma.$GameMatchPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first GameMatch that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameMatchFindFirstArgs} args - Arguments to find a GameMatch
     * @example
     * // Get one GameMatch
     * const gameMatch = await prisma.gameMatch.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends GameMatchFindFirstArgs>(args?: SelectSubset<T, GameMatchFindFirstArgs<ExtArgs>>): Prisma__GameMatchClient<$Result.GetResult<Prisma.$GameMatchPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first GameMatch that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameMatchFindFirstOrThrowArgs} args - Arguments to find a GameMatch
     * @example
     * // Get one GameMatch
     * const gameMatch = await prisma.gameMatch.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends GameMatchFindFirstOrThrowArgs>(args?: SelectSubset<T, GameMatchFindFirstOrThrowArgs<ExtArgs>>): Prisma__GameMatchClient<$Result.GetResult<Prisma.$GameMatchPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more GameMatches that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameMatchFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all GameMatches
     * const gameMatches = await prisma.gameMatch.findMany()
     * 
     * // Get first 10 GameMatches
     * const gameMatches = await prisma.gameMatch.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const gameMatchWithIdOnly = await prisma.gameMatch.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends GameMatchFindManyArgs>(args?: SelectSubset<T, GameMatchFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GameMatchPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a GameMatch.
     * @param {GameMatchCreateArgs} args - Arguments to create a GameMatch.
     * @example
     * // Create one GameMatch
     * const GameMatch = await prisma.gameMatch.create({
     *   data: {
     *     // ... data to create a GameMatch
     *   }
     * })
     * 
     */
    create<T extends GameMatchCreateArgs>(args: SelectSubset<T, GameMatchCreateArgs<ExtArgs>>): Prisma__GameMatchClient<$Result.GetResult<Prisma.$GameMatchPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many GameMatches.
     * @param {GameMatchCreateManyArgs} args - Arguments to create many GameMatches.
     * @example
     * // Create many GameMatches
     * const gameMatch = await prisma.gameMatch.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends GameMatchCreateManyArgs>(args?: SelectSubset<T, GameMatchCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many GameMatches and returns the data saved in the database.
     * @param {GameMatchCreateManyAndReturnArgs} args - Arguments to create many GameMatches.
     * @example
     * // Create many GameMatches
     * const gameMatch = await prisma.gameMatch.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many GameMatches and only return the `id`
     * const gameMatchWithIdOnly = await prisma.gameMatch.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends GameMatchCreateManyAndReturnArgs>(args?: SelectSubset<T, GameMatchCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GameMatchPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a GameMatch.
     * @param {GameMatchDeleteArgs} args - Arguments to delete one GameMatch.
     * @example
     * // Delete one GameMatch
     * const GameMatch = await prisma.gameMatch.delete({
     *   where: {
     *     // ... filter to delete one GameMatch
     *   }
     * })
     * 
     */
    delete<T extends GameMatchDeleteArgs>(args: SelectSubset<T, GameMatchDeleteArgs<ExtArgs>>): Prisma__GameMatchClient<$Result.GetResult<Prisma.$GameMatchPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one GameMatch.
     * @param {GameMatchUpdateArgs} args - Arguments to update one GameMatch.
     * @example
     * // Update one GameMatch
     * const gameMatch = await prisma.gameMatch.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends GameMatchUpdateArgs>(args: SelectSubset<T, GameMatchUpdateArgs<ExtArgs>>): Prisma__GameMatchClient<$Result.GetResult<Prisma.$GameMatchPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more GameMatches.
     * @param {GameMatchDeleteManyArgs} args - Arguments to filter GameMatches to delete.
     * @example
     * // Delete a few GameMatches
     * const { count } = await prisma.gameMatch.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends GameMatchDeleteManyArgs>(args?: SelectSubset<T, GameMatchDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more GameMatches.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameMatchUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many GameMatches
     * const gameMatch = await prisma.gameMatch.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends GameMatchUpdateManyArgs>(args: SelectSubset<T, GameMatchUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more GameMatches and returns the data updated in the database.
     * @param {GameMatchUpdateManyAndReturnArgs} args - Arguments to update many GameMatches.
     * @example
     * // Update many GameMatches
     * const gameMatch = await prisma.gameMatch.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more GameMatches and only return the `id`
     * const gameMatchWithIdOnly = await prisma.gameMatch.updateManyAndReturn({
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
    updateManyAndReturn<T extends GameMatchUpdateManyAndReturnArgs>(args: SelectSubset<T, GameMatchUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GameMatchPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one GameMatch.
     * @param {GameMatchUpsertArgs} args - Arguments to update or create a GameMatch.
     * @example
     * // Update or create a GameMatch
     * const gameMatch = await prisma.gameMatch.upsert({
     *   create: {
     *     // ... data to create a GameMatch
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the GameMatch we want to update
     *   }
     * })
     */
    upsert<T extends GameMatchUpsertArgs>(args: SelectSubset<T, GameMatchUpsertArgs<ExtArgs>>): Prisma__GameMatchClient<$Result.GetResult<Prisma.$GameMatchPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of GameMatches.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameMatchCountArgs} args - Arguments to filter GameMatches to count.
     * @example
     * // Count the number of GameMatches
     * const count = await prisma.gameMatch.count({
     *   where: {
     *     // ... the filter for the GameMatches we want to count
     *   }
     * })
    **/
    count<T extends GameMatchCountArgs>(
      args?: Subset<T, GameMatchCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], GameMatchCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a GameMatch.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameMatchAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends GameMatchAggregateArgs>(args: Subset<T, GameMatchAggregateArgs>): Prisma.PrismaPromise<GetGameMatchAggregateType<T>>

    /**
     * Group by GameMatch.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameMatchGroupByArgs} args - Group by arguments.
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
      T extends GameMatchGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: GameMatchGroupByArgs['orderBy'] }
        : { orderBy?: GameMatchGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, GameMatchGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetGameMatchGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the GameMatch model
   */
  readonly fields: GameMatchFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for GameMatch.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__GameMatchClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    players<T extends GameMatch$playersArgs<ExtArgs> = {}>(args?: Subset<T, GameMatch$playersArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GameParticipantPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    moves<T extends GameMatch$movesArgs<ExtArgs> = {}>(args?: Subset<T, GameMatch$movesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GameMovePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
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
   * Fields of the GameMatch model
   */
  interface GameMatchFieldRefs {
    readonly id: FieldRef<"GameMatch", 'String'>
    readonly kind: FieldRef<"GameMatch", 'String'>
    readonly mode: FieldRef<"GameMatch", 'String'>
    readonly status: FieldRef<"GameMatch", 'String'>
    readonly creatorId: FieldRef<"GameMatch", 'String'>
    readonly winnerId: FieldRef<"GameMatch", 'String'>
    readonly rematchOfId: FieldRef<"GameMatch", 'String'>
    readonly turn: FieldRef<"GameMatch", 'Int'>
    readonly eloDelta: FieldRef<"GameMatch", 'Int'>
    readonly state: FieldRef<"GameMatch", 'Json'>
    readonly createdAt: FieldRef<"GameMatch", 'DateTime'>
    readonly updatedAt: FieldRef<"GameMatch", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * GameMatch findUnique
   */
  export type GameMatchFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMatch
     */
    select?: GameMatchSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMatch
     */
    omit?: GameMatchOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMatchInclude<ExtArgs> | null
    /**
     * Filter, which GameMatch to fetch.
     */
    where: GameMatchWhereUniqueInput
  }

  /**
   * GameMatch findUniqueOrThrow
   */
  export type GameMatchFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMatch
     */
    select?: GameMatchSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMatch
     */
    omit?: GameMatchOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMatchInclude<ExtArgs> | null
    /**
     * Filter, which GameMatch to fetch.
     */
    where: GameMatchWhereUniqueInput
  }

  /**
   * GameMatch findFirst
   */
  export type GameMatchFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMatch
     */
    select?: GameMatchSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMatch
     */
    omit?: GameMatchOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMatchInclude<ExtArgs> | null
    /**
     * Filter, which GameMatch to fetch.
     */
    where?: GameMatchWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameMatches to fetch.
     */
    orderBy?: GameMatchOrderByWithRelationInput | GameMatchOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for GameMatches.
     */
    cursor?: GameMatchWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameMatches from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameMatches.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of GameMatches.
     */
    distinct?: GameMatchScalarFieldEnum | GameMatchScalarFieldEnum[]
  }

  /**
   * GameMatch findFirstOrThrow
   */
  export type GameMatchFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMatch
     */
    select?: GameMatchSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMatch
     */
    omit?: GameMatchOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMatchInclude<ExtArgs> | null
    /**
     * Filter, which GameMatch to fetch.
     */
    where?: GameMatchWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameMatches to fetch.
     */
    orderBy?: GameMatchOrderByWithRelationInput | GameMatchOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for GameMatches.
     */
    cursor?: GameMatchWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameMatches from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameMatches.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of GameMatches.
     */
    distinct?: GameMatchScalarFieldEnum | GameMatchScalarFieldEnum[]
  }

  /**
   * GameMatch findMany
   */
  export type GameMatchFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMatch
     */
    select?: GameMatchSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMatch
     */
    omit?: GameMatchOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMatchInclude<ExtArgs> | null
    /**
     * Filter, which GameMatches to fetch.
     */
    where?: GameMatchWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameMatches to fetch.
     */
    orderBy?: GameMatchOrderByWithRelationInput | GameMatchOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing GameMatches.
     */
    cursor?: GameMatchWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameMatches from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameMatches.
     */
    skip?: number
    distinct?: GameMatchScalarFieldEnum | GameMatchScalarFieldEnum[]
  }

  /**
   * GameMatch create
   */
  export type GameMatchCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMatch
     */
    select?: GameMatchSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMatch
     */
    omit?: GameMatchOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMatchInclude<ExtArgs> | null
    /**
     * The data needed to create a GameMatch.
     */
    data: XOR<GameMatchCreateInput, GameMatchUncheckedCreateInput>
  }

  /**
   * GameMatch createMany
   */
  export type GameMatchCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many GameMatches.
     */
    data: GameMatchCreateManyInput | GameMatchCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * GameMatch createManyAndReturn
   */
  export type GameMatchCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMatch
     */
    select?: GameMatchSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the GameMatch
     */
    omit?: GameMatchOmit<ExtArgs> | null
    /**
     * The data used to create many GameMatches.
     */
    data: GameMatchCreateManyInput | GameMatchCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * GameMatch update
   */
  export type GameMatchUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMatch
     */
    select?: GameMatchSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMatch
     */
    omit?: GameMatchOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMatchInclude<ExtArgs> | null
    /**
     * The data needed to update a GameMatch.
     */
    data: XOR<GameMatchUpdateInput, GameMatchUncheckedUpdateInput>
    /**
     * Choose, which GameMatch to update.
     */
    where: GameMatchWhereUniqueInput
  }

  /**
   * GameMatch updateMany
   */
  export type GameMatchUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update GameMatches.
     */
    data: XOR<GameMatchUpdateManyMutationInput, GameMatchUncheckedUpdateManyInput>
    /**
     * Filter which GameMatches to update
     */
    where?: GameMatchWhereInput
    /**
     * Limit how many GameMatches to update.
     */
    limit?: number
  }

  /**
   * GameMatch updateManyAndReturn
   */
  export type GameMatchUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMatch
     */
    select?: GameMatchSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the GameMatch
     */
    omit?: GameMatchOmit<ExtArgs> | null
    /**
     * The data used to update GameMatches.
     */
    data: XOR<GameMatchUpdateManyMutationInput, GameMatchUncheckedUpdateManyInput>
    /**
     * Filter which GameMatches to update
     */
    where?: GameMatchWhereInput
    /**
     * Limit how many GameMatches to update.
     */
    limit?: number
  }

  /**
   * GameMatch upsert
   */
  export type GameMatchUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMatch
     */
    select?: GameMatchSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMatch
     */
    omit?: GameMatchOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMatchInclude<ExtArgs> | null
    /**
     * The filter to search for the GameMatch to update in case it exists.
     */
    where: GameMatchWhereUniqueInput
    /**
     * In case the GameMatch found by the `where` argument doesn't exist, create a new GameMatch with this data.
     */
    create: XOR<GameMatchCreateInput, GameMatchUncheckedCreateInput>
    /**
     * In case the GameMatch was found with the provided `where` argument, update it with this data.
     */
    update: XOR<GameMatchUpdateInput, GameMatchUncheckedUpdateInput>
  }

  /**
   * GameMatch delete
   */
  export type GameMatchDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMatch
     */
    select?: GameMatchSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMatch
     */
    omit?: GameMatchOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMatchInclude<ExtArgs> | null
    /**
     * Filter which GameMatch to delete.
     */
    where: GameMatchWhereUniqueInput
  }

  /**
   * GameMatch deleteMany
   */
  export type GameMatchDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which GameMatches to delete
     */
    where?: GameMatchWhereInput
    /**
     * Limit how many GameMatches to delete.
     */
    limit?: number
  }

  /**
   * GameMatch.players
   */
  export type GameMatch$playersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameParticipant
     */
    select?: GameParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameParticipant
     */
    omit?: GameParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameParticipantInclude<ExtArgs> | null
    where?: GameParticipantWhereInput
    orderBy?: GameParticipantOrderByWithRelationInput | GameParticipantOrderByWithRelationInput[]
    cursor?: GameParticipantWhereUniqueInput
    take?: number
    skip?: number
    distinct?: GameParticipantScalarFieldEnum | GameParticipantScalarFieldEnum[]
  }

  /**
   * GameMatch.moves
   */
  export type GameMatch$movesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMove
     */
    select?: GameMoveSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMove
     */
    omit?: GameMoveOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMoveInclude<ExtArgs> | null
    where?: GameMoveWhereInput
    orderBy?: GameMoveOrderByWithRelationInput | GameMoveOrderByWithRelationInput[]
    cursor?: GameMoveWhereUniqueInput
    take?: number
    skip?: number
    distinct?: GameMoveScalarFieldEnum | GameMoveScalarFieldEnum[]
  }

  /**
   * GameMatch without action
   */
  export type GameMatchDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMatch
     */
    select?: GameMatchSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMatch
     */
    omit?: GameMatchOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMatchInclude<ExtArgs> | null
  }


  /**
   * Model GameParticipant
   */

  export type AggregateGameParticipant = {
    _count: GameParticipantCountAggregateOutputType | null
    _avg: GameParticipantAvgAggregateOutputType | null
    _sum: GameParticipantSumAggregateOutputType | null
    _min: GameParticipantMinAggregateOutputType | null
    _max: GameParticipantMaxAggregateOutputType | null
  }

  export type GameParticipantAvgAggregateOutputType = {
    seat: number | null
  }

  export type GameParticipantSumAggregateOutputType = {
    seat: number | null
  }

  export type GameParticipantMinAggregateOutputType = {
    matchId: string | null
    userId: string | null
    role: string | null
    seat: number | null
    joinedAt: Date | null
  }

  export type GameParticipantMaxAggregateOutputType = {
    matchId: string | null
    userId: string | null
    role: string | null
    seat: number | null
    joinedAt: Date | null
  }

  export type GameParticipantCountAggregateOutputType = {
    matchId: number
    userId: number
    role: number
    seat: number
    joinedAt: number
    _all: number
  }


  export type GameParticipantAvgAggregateInputType = {
    seat?: true
  }

  export type GameParticipantSumAggregateInputType = {
    seat?: true
  }

  export type GameParticipantMinAggregateInputType = {
    matchId?: true
    userId?: true
    role?: true
    seat?: true
    joinedAt?: true
  }

  export type GameParticipantMaxAggregateInputType = {
    matchId?: true
    userId?: true
    role?: true
    seat?: true
    joinedAt?: true
  }

  export type GameParticipantCountAggregateInputType = {
    matchId?: true
    userId?: true
    role?: true
    seat?: true
    joinedAt?: true
    _all?: true
  }

  export type GameParticipantAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which GameParticipant to aggregate.
     */
    where?: GameParticipantWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameParticipants to fetch.
     */
    orderBy?: GameParticipantOrderByWithRelationInput | GameParticipantOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: GameParticipantWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameParticipants from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameParticipants.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned GameParticipants
    **/
    _count?: true | GameParticipantCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: GameParticipantAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: GameParticipantSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: GameParticipantMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: GameParticipantMaxAggregateInputType
  }

  export type GetGameParticipantAggregateType<T extends GameParticipantAggregateArgs> = {
        [P in keyof T & keyof AggregateGameParticipant]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateGameParticipant[P]>
      : GetScalarType<T[P], AggregateGameParticipant[P]>
  }




  export type GameParticipantGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: GameParticipantWhereInput
    orderBy?: GameParticipantOrderByWithAggregationInput | GameParticipantOrderByWithAggregationInput[]
    by: GameParticipantScalarFieldEnum[] | GameParticipantScalarFieldEnum
    having?: GameParticipantScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: GameParticipantCountAggregateInputType | true
    _avg?: GameParticipantAvgAggregateInputType
    _sum?: GameParticipantSumAggregateInputType
    _min?: GameParticipantMinAggregateInputType
    _max?: GameParticipantMaxAggregateInputType
  }

  export type GameParticipantGroupByOutputType = {
    matchId: string
    userId: string
    role: string
    seat: number
    joinedAt: Date
    _count: GameParticipantCountAggregateOutputType | null
    _avg: GameParticipantAvgAggregateOutputType | null
    _sum: GameParticipantSumAggregateOutputType | null
    _min: GameParticipantMinAggregateOutputType | null
    _max: GameParticipantMaxAggregateOutputType | null
  }

  type GetGameParticipantGroupByPayload<T extends GameParticipantGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<GameParticipantGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof GameParticipantGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], GameParticipantGroupByOutputType[P]>
            : GetScalarType<T[P], GameParticipantGroupByOutputType[P]>
        }
      >
    >


  export type GameParticipantSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    matchId?: boolean
    userId?: boolean
    role?: boolean
    seat?: boolean
    joinedAt?: boolean
    match?: boolean | GameMatchDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["gameParticipant"]>

  export type GameParticipantSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    matchId?: boolean
    userId?: boolean
    role?: boolean
    seat?: boolean
    joinedAt?: boolean
    match?: boolean | GameMatchDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["gameParticipant"]>

  export type GameParticipantSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    matchId?: boolean
    userId?: boolean
    role?: boolean
    seat?: boolean
    joinedAt?: boolean
    match?: boolean | GameMatchDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["gameParticipant"]>

  export type GameParticipantSelectScalar = {
    matchId?: boolean
    userId?: boolean
    role?: boolean
    seat?: boolean
    joinedAt?: boolean
  }

  export type GameParticipantOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"matchId" | "userId" | "role" | "seat" | "joinedAt", ExtArgs["result"]["gameParticipant"]>
  export type GameParticipantInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    match?: boolean | GameMatchDefaultArgs<ExtArgs>
  }
  export type GameParticipantIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    match?: boolean | GameMatchDefaultArgs<ExtArgs>
  }
  export type GameParticipantIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    match?: boolean | GameMatchDefaultArgs<ExtArgs>
  }

  export type $GameParticipantPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "GameParticipant"
    objects: {
      match: Prisma.$GameMatchPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      matchId: string
      userId: string
      role: string
      seat: number
      joinedAt: Date
    }, ExtArgs["result"]["gameParticipant"]>
    composites: {}
  }

  type GameParticipantGetPayload<S extends boolean | null | undefined | GameParticipantDefaultArgs> = $Result.GetResult<Prisma.$GameParticipantPayload, S>

  type GameParticipantCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<GameParticipantFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: GameParticipantCountAggregateInputType | true
    }

  export interface GameParticipantDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['GameParticipant'], meta: { name: 'GameParticipant' } }
    /**
     * Find zero or one GameParticipant that matches the filter.
     * @param {GameParticipantFindUniqueArgs} args - Arguments to find a GameParticipant
     * @example
     * // Get one GameParticipant
     * const gameParticipant = await prisma.gameParticipant.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends GameParticipantFindUniqueArgs>(args: SelectSubset<T, GameParticipantFindUniqueArgs<ExtArgs>>): Prisma__GameParticipantClient<$Result.GetResult<Prisma.$GameParticipantPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one GameParticipant that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {GameParticipantFindUniqueOrThrowArgs} args - Arguments to find a GameParticipant
     * @example
     * // Get one GameParticipant
     * const gameParticipant = await prisma.gameParticipant.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends GameParticipantFindUniqueOrThrowArgs>(args: SelectSubset<T, GameParticipantFindUniqueOrThrowArgs<ExtArgs>>): Prisma__GameParticipantClient<$Result.GetResult<Prisma.$GameParticipantPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first GameParticipant that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameParticipantFindFirstArgs} args - Arguments to find a GameParticipant
     * @example
     * // Get one GameParticipant
     * const gameParticipant = await prisma.gameParticipant.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends GameParticipantFindFirstArgs>(args?: SelectSubset<T, GameParticipantFindFirstArgs<ExtArgs>>): Prisma__GameParticipantClient<$Result.GetResult<Prisma.$GameParticipantPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first GameParticipant that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameParticipantFindFirstOrThrowArgs} args - Arguments to find a GameParticipant
     * @example
     * // Get one GameParticipant
     * const gameParticipant = await prisma.gameParticipant.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends GameParticipantFindFirstOrThrowArgs>(args?: SelectSubset<T, GameParticipantFindFirstOrThrowArgs<ExtArgs>>): Prisma__GameParticipantClient<$Result.GetResult<Prisma.$GameParticipantPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more GameParticipants that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameParticipantFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all GameParticipants
     * const gameParticipants = await prisma.gameParticipant.findMany()
     * 
     * // Get first 10 GameParticipants
     * const gameParticipants = await prisma.gameParticipant.findMany({ take: 10 })
     * 
     * // Only select the `matchId`
     * const gameParticipantWithMatchIdOnly = await prisma.gameParticipant.findMany({ select: { matchId: true } })
     * 
     */
    findMany<T extends GameParticipantFindManyArgs>(args?: SelectSubset<T, GameParticipantFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GameParticipantPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a GameParticipant.
     * @param {GameParticipantCreateArgs} args - Arguments to create a GameParticipant.
     * @example
     * // Create one GameParticipant
     * const GameParticipant = await prisma.gameParticipant.create({
     *   data: {
     *     // ... data to create a GameParticipant
     *   }
     * })
     * 
     */
    create<T extends GameParticipantCreateArgs>(args: SelectSubset<T, GameParticipantCreateArgs<ExtArgs>>): Prisma__GameParticipantClient<$Result.GetResult<Prisma.$GameParticipantPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many GameParticipants.
     * @param {GameParticipantCreateManyArgs} args - Arguments to create many GameParticipants.
     * @example
     * // Create many GameParticipants
     * const gameParticipant = await prisma.gameParticipant.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends GameParticipantCreateManyArgs>(args?: SelectSubset<T, GameParticipantCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many GameParticipants and returns the data saved in the database.
     * @param {GameParticipantCreateManyAndReturnArgs} args - Arguments to create many GameParticipants.
     * @example
     * // Create many GameParticipants
     * const gameParticipant = await prisma.gameParticipant.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many GameParticipants and only return the `matchId`
     * const gameParticipantWithMatchIdOnly = await prisma.gameParticipant.createManyAndReturn({
     *   select: { matchId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends GameParticipantCreateManyAndReturnArgs>(args?: SelectSubset<T, GameParticipantCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GameParticipantPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a GameParticipant.
     * @param {GameParticipantDeleteArgs} args - Arguments to delete one GameParticipant.
     * @example
     * // Delete one GameParticipant
     * const GameParticipant = await prisma.gameParticipant.delete({
     *   where: {
     *     // ... filter to delete one GameParticipant
     *   }
     * })
     * 
     */
    delete<T extends GameParticipantDeleteArgs>(args: SelectSubset<T, GameParticipantDeleteArgs<ExtArgs>>): Prisma__GameParticipantClient<$Result.GetResult<Prisma.$GameParticipantPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one GameParticipant.
     * @param {GameParticipantUpdateArgs} args - Arguments to update one GameParticipant.
     * @example
     * // Update one GameParticipant
     * const gameParticipant = await prisma.gameParticipant.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends GameParticipantUpdateArgs>(args: SelectSubset<T, GameParticipantUpdateArgs<ExtArgs>>): Prisma__GameParticipantClient<$Result.GetResult<Prisma.$GameParticipantPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more GameParticipants.
     * @param {GameParticipantDeleteManyArgs} args - Arguments to filter GameParticipants to delete.
     * @example
     * // Delete a few GameParticipants
     * const { count } = await prisma.gameParticipant.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends GameParticipantDeleteManyArgs>(args?: SelectSubset<T, GameParticipantDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more GameParticipants.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameParticipantUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many GameParticipants
     * const gameParticipant = await prisma.gameParticipant.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends GameParticipantUpdateManyArgs>(args: SelectSubset<T, GameParticipantUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more GameParticipants and returns the data updated in the database.
     * @param {GameParticipantUpdateManyAndReturnArgs} args - Arguments to update many GameParticipants.
     * @example
     * // Update many GameParticipants
     * const gameParticipant = await prisma.gameParticipant.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more GameParticipants and only return the `matchId`
     * const gameParticipantWithMatchIdOnly = await prisma.gameParticipant.updateManyAndReturn({
     *   select: { matchId: true },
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
    updateManyAndReturn<T extends GameParticipantUpdateManyAndReturnArgs>(args: SelectSubset<T, GameParticipantUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GameParticipantPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one GameParticipant.
     * @param {GameParticipantUpsertArgs} args - Arguments to update or create a GameParticipant.
     * @example
     * // Update or create a GameParticipant
     * const gameParticipant = await prisma.gameParticipant.upsert({
     *   create: {
     *     // ... data to create a GameParticipant
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the GameParticipant we want to update
     *   }
     * })
     */
    upsert<T extends GameParticipantUpsertArgs>(args: SelectSubset<T, GameParticipantUpsertArgs<ExtArgs>>): Prisma__GameParticipantClient<$Result.GetResult<Prisma.$GameParticipantPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of GameParticipants.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameParticipantCountArgs} args - Arguments to filter GameParticipants to count.
     * @example
     * // Count the number of GameParticipants
     * const count = await prisma.gameParticipant.count({
     *   where: {
     *     // ... the filter for the GameParticipants we want to count
     *   }
     * })
    **/
    count<T extends GameParticipantCountArgs>(
      args?: Subset<T, GameParticipantCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], GameParticipantCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a GameParticipant.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameParticipantAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends GameParticipantAggregateArgs>(args: Subset<T, GameParticipantAggregateArgs>): Prisma.PrismaPromise<GetGameParticipantAggregateType<T>>

    /**
     * Group by GameParticipant.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameParticipantGroupByArgs} args - Group by arguments.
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
      T extends GameParticipantGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: GameParticipantGroupByArgs['orderBy'] }
        : { orderBy?: GameParticipantGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, GameParticipantGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetGameParticipantGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the GameParticipant model
   */
  readonly fields: GameParticipantFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for GameParticipant.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__GameParticipantClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    match<T extends GameMatchDefaultArgs<ExtArgs> = {}>(args?: Subset<T, GameMatchDefaultArgs<ExtArgs>>): Prisma__GameMatchClient<$Result.GetResult<Prisma.$GameMatchPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the GameParticipant model
   */
  interface GameParticipantFieldRefs {
    readonly matchId: FieldRef<"GameParticipant", 'String'>
    readonly userId: FieldRef<"GameParticipant", 'String'>
    readonly role: FieldRef<"GameParticipant", 'String'>
    readonly seat: FieldRef<"GameParticipant", 'Int'>
    readonly joinedAt: FieldRef<"GameParticipant", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * GameParticipant findUnique
   */
  export type GameParticipantFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameParticipant
     */
    select?: GameParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameParticipant
     */
    omit?: GameParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameParticipantInclude<ExtArgs> | null
    /**
     * Filter, which GameParticipant to fetch.
     */
    where: GameParticipantWhereUniqueInput
  }

  /**
   * GameParticipant findUniqueOrThrow
   */
  export type GameParticipantFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameParticipant
     */
    select?: GameParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameParticipant
     */
    omit?: GameParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameParticipantInclude<ExtArgs> | null
    /**
     * Filter, which GameParticipant to fetch.
     */
    where: GameParticipantWhereUniqueInput
  }

  /**
   * GameParticipant findFirst
   */
  export type GameParticipantFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameParticipant
     */
    select?: GameParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameParticipant
     */
    omit?: GameParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameParticipantInclude<ExtArgs> | null
    /**
     * Filter, which GameParticipant to fetch.
     */
    where?: GameParticipantWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameParticipants to fetch.
     */
    orderBy?: GameParticipantOrderByWithRelationInput | GameParticipantOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for GameParticipants.
     */
    cursor?: GameParticipantWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameParticipants from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameParticipants.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of GameParticipants.
     */
    distinct?: GameParticipantScalarFieldEnum | GameParticipantScalarFieldEnum[]
  }

  /**
   * GameParticipant findFirstOrThrow
   */
  export type GameParticipantFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameParticipant
     */
    select?: GameParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameParticipant
     */
    omit?: GameParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameParticipantInclude<ExtArgs> | null
    /**
     * Filter, which GameParticipant to fetch.
     */
    where?: GameParticipantWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameParticipants to fetch.
     */
    orderBy?: GameParticipantOrderByWithRelationInput | GameParticipantOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for GameParticipants.
     */
    cursor?: GameParticipantWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameParticipants from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameParticipants.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of GameParticipants.
     */
    distinct?: GameParticipantScalarFieldEnum | GameParticipantScalarFieldEnum[]
  }

  /**
   * GameParticipant findMany
   */
  export type GameParticipantFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameParticipant
     */
    select?: GameParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameParticipant
     */
    omit?: GameParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameParticipantInclude<ExtArgs> | null
    /**
     * Filter, which GameParticipants to fetch.
     */
    where?: GameParticipantWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameParticipants to fetch.
     */
    orderBy?: GameParticipantOrderByWithRelationInput | GameParticipantOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing GameParticipants.
     */
    cursor?: GameParticipantWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameParticipants from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameParticipants.
     */
    skip?: number
    distinct?: GameParticipantScalarFieldEnum | GameParticipantScalarFieldEnum[]
  }

  /**
   * GameParticipant create
   */
  export type GameParticipantCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameParticipant
     */
    select?: GameParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameParticipant
     */
    omit?: GameParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameParticipantInclude<ExtArgs> | null
    /**
     * The data needed to create a GameParticipant.
     */
    data: XOR<GameParticipantCreateInput, GameParticipantUncheckedCreateInput>
  }

  /**
   * GameParticipant createMany
   */
  export type GameParticipantCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many GameParticipants.
     */
    data: GameParticipantCreateManyInput | GameParticipantCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * GameParticipant createManyAndReturn
   */
  export type GameParticipantCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameParticipant
     */
    select?: GameParticipantSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the GameParticipant
     */
    omit?: GameParticipantOmit<ExtArgs> | null
    /**
     * The data used to create many GameParticipants.
     */
    data: GameParticipantCreateManyInput | GameParticipantCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameParticipantIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * GameParticipant update
   */
  export type GameParticipantUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameParticipant
     */
    select?: GameParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameParticipant
     */
    omit?: GameParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameParticipantInclude<ExtArgs> | null
    /**
     * The data needed to update a GameParticipant.
     */
    data: XOR<GameParticipantUpdateInput, GameParticipantUncheckedUpdateInput>
    /**
     * Choose, which GameParticipant to update.
     */
    where: GameParticipantWhereUniqueInput
  }

  /**
   * GameParticipant updateMany
   */
  export type GameParticipantUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update GameParticipants.
     */
    data: XOR<GameParticipantUpdateManyMutationInput, GameParticipantUncheckedUpdateManyInput>
    /**
     * Filter which GameParticipants to update
     */
    where?: GameParticipantWhereInput
    /**
     * Limit how many GameParticipants to update.
     */
    limit?: number
  }

  /**
   * GameParticipant updateManyAndReturn
   */
  export type GameParticipantUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameParticipant
     */
    select?: GameParticipantSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the GameParticipant
     */
    omit?: GameParticipantOmit<ExtArgs> | null
    /**
     * The data used to update GameParticipants.
     */
    data: XOR<GameParticipantUpdateManyMutationInput, GameParticipantUncheckedUpdateManyInput>
    /**
     * Filter which GameParticipants to update
     */
    where?: GameParticipantWhereInput
    /**
     * Limit how many GameParticipants to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameParticipantIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * GameParticipant upsert
   */
  export type GameParticipantUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameParticipant
     */
    select?: GameParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameParticipant
     */
    omit?: GameParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameParticipantInclude<ExtArgs> | null
    /**
     * The filter to search for the GameParticipant to update in case it exists.
     */
    where: GameParticipantWhereUniqueInput
    /**
     * In case the GameParticipant found by the `where` argument doesn't exist, create a new GameParticipant with this data.
     */
    create: XOR<GameParticipantCreateInput, GameParticipantUncheckedCreateInput>
    /**
     * In case the GameParticipant was found with the provided `where` argument, update it with this data.
     */
    update: XOR<GameParticipantUpdateInput, GameParticipantUncheckedUpdateInput>
  }

  /**
   * GameParticipant delete
   */
  export type GameParticipantDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameParticipant
     */
    select?: GameParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameParticipant
     */
    omit?: GameParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameParticipantInclude<ExtArgs> | null
    /**
     * Filter which GameParticipant to delete.
     */
    where: GameParticipantWhereUniqueInput
  }

  /**
   * GameParticipant deleteMany
   */
  export type GameParticipantDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which GameParticipants to delete
     */
    where?: GameParticipantWhereInput
    /**
     * Limit how many GameParticipants to delete.
     */
    limit?: number
  }

  /**
   * GameParticipant without action
   */
  export type GameParticipantDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameParticipant
     */
    select?: GameParticipantSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameParticipant
     */
    omit?: GameParticipantOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameParticipantInclude<ExtArgs> | null
  }


  /**
   * Model GameMove
   */

  export type AggregateGameMove = {
    _count: GameMoveCountAggregateOutputType | null
    _avg: GameMoveAvgAggregateOutputType | null
    _sum: GameMoveSumAggregateOutputType | null
    _min: GameMoveMinAggregateOutputType | null
    _max: GameMoveMaxAggregateOutputType | null
  }

  export type GameMoveAvgAggregateOutputType = {
    turn: number | null
  }

  export type GameMoveSumAggregateOutputType = {
    turn: number | null
  }

  export type GameMoveMinAggregateOutputType = {
    id: string | null
    matchId: string | null
    actorId: string | null
    idempotencyKey: string | null
    turn: number | null
    createdAt: Date | null
  }

  export type GameMoveMaxAggregateOutputType = {
    id: string | null
    matchId: string | null
    actorId: string | null
    idempotencyKey: string | null
    turn: number | null
    createdAt: Date | null
  }

  export type GameMoveCountAggregateOutputType = {
    id: number
    matchId: number
    actorId: number
    idempotencyKey: number
    turn: number
    action: number
    resultState: number
    createdAt: number
    _all: number
  }


  export type GameMoveAvgAggregateInputType = {
    turn?: true
  }

  export type GameMoveSumAggregateInputType = {
    turn?: true
  }

  export type GameMoveMinAggregateInputType = {
    id?: true
    matchId?: true
    actorId?: true
    idempotencyKey?: true
    turn?: true
    createdAt?: true
  }

  export type GameMoveMaxAggregateInputType = {
    id?: true
    matchId?: true
    actorId?: true
    idempotencyKey?: true
    turn?: true
    createdAt?: true
  }

  export type GameMoveCountAggregateInputType = {
    id?: true
    matchId?: true
    actorId?: true
    idempotencyKey?: true
    turn?: true
    action?: true
    resultState?: true
    createdAt?: true
    _all?: true
  }

  export type GameMoveAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which GameMove to aggregate.
     */
    where?: GameMoveWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameMoves to fetch.
     */
    orderBy?: GameMoveOrderByWithRelationInput | GameMoveOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: GameMoveWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameMoves from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameMoves.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned GameMoves
    **/
    _count?: true | GameMoveCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: GameMoveAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: GameMoveSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: GameMoveMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: GameMoveMaxAggregateInputType
  }

  export type GetGameMoveAggregateType<T extends GameMoveAggregateArgs> = {
        [P in keyof T & keyof AggregateGameMove]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateGameMove[P]>
      : GetScalarType<T[P], AggregateGameMove[P]>
  }




  export type GameMoveGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: GameMoveWhereInput
    orderBy?: GameMoveOrderByWithAggregationInput | GameMoveOrderByWithAggregationInput[]
    by: GameMoveScalarFieldEnum[] | GameMoveScalarFieldEnum
    having?: GameMoveScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: GameMoveCountAggregateInputType | true
    _avg?: GameMoveAvgAggregateInputType
    _sum?: GameMoveSumAggregateInputType
    _min?: GameMoveMinAggregateInputType
    _max?: GameMoveMaxAggregateInputType
  }

  export type GameMoveGroupByOutputType = {
    id: string
    matchId: string
    actorId: string
    idempotencyKey: string
    turn: number
    action: JsonValue
    resultState: JsonValue
    createdAt: Date
    _count: GameMoveCountAggregateOutputType | null
    _avg: GameMoveAvgAggregateOutputType | null
    _sum: GameMoveSumAggregateOutputType | null
    _min: GameMoveMinAggregateOutputType | null
    _max: GameMoveMaxAggregateOutputType | null
  }

  type GetGameMoveGroupByPayload<T extends GameMoveGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<GameMoveGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof GameMoveGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], GameMoveGroupByOutputType[P]>
            : GetScalarType<T[P], GameMoveGroupByOutputType[P]>
        }
      >
    >


  export type GameMoveSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    matchId?: boolean
    actorId?: boolean
    idempotencyKey?: boolean
    turn?: boolean
    action?: boolean
    resultState?: boolean
    createdAt?: boolean
    match?: boolean | GameMatchDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["gameMove"]>

  export type GameMoveSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    matchId?: boolean
    actorId?: boolean
    idempotencyKey?: boolean
    turn?: boolean
    action?: boolean
    resultState?: boolean
    createdAt?: boolean
    match?: boolean | GameMatchDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["gameMove"]>

  export type GameMoveSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    matchId?: boolean
    actorId?: boolean
    idempotencyKey?: boolean
    turn?: boolean
    action?: boolean
    resultState?: boolean
    createdAt?: boolean
    match?: boolean | GameMatchDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["gameMove"]>

  export type GameMoveSelectScalar = {
    id?: boolean
    matchId?: boolean
    actorId?: boolean
    idempotencyKey?: boolean
    turn?: boolean
    action?: boolean
    resultState?: boolean
    createdAt?: boolean
  }

  export type GameMoveOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "matchId" | "actorId" | "idempotencyKey" | "turn" | "action" | "resultState" | "createdAt", ExtArgs["result"]["gameMove"]>
  export type GameMoveInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    match?: boolean | GameMatchDefaultArgs<ExtArgs>
  }
  export type GameMoveIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    match?: boolean | GameMatchDefaultArgs<ExtArgs>
  }
  export type GameMoveIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    match?: boolean | GameMatchDefaultArgs<ExtArgs>
  }

  export type $GameMovePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "GameMove"
    objects: {
      match: Prisma.$GameMatchPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      matchId: string
      actorId: string
      idempotencyKey: string
      turn: number
      action: Prisma.JsonValue
      resultState: Prisma.JsonValue
      createdAt: Date
    }, ExtArgs["result"]["gameMove"]>
    composites: {}
  }

  type GameMoveGetPayload<S extends boolean | null | undefined | GameMoveDefaultArgs> = $Result.GetResult<Prisma.$GameMovePayload, S>

  type GameMoveCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<GameMoveFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: GameMoveCountAggregateInputType | true
    }

  export interface GameMoveDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['GameMove'], meta: { name: 'GameMove' } }
    /**
     * Find zero or one GameMove that matches the filter.
     * @param {GameMoveFindUniqueArgs} args - Arguments to find a GameMove
     * @example
     * // Get one GameMove
     * const gameMove = await prisma.gameMove.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends GameMoveFindUniqueArgs>(args: SelectSubset<T, GameMoveFindUniqueArgs<ExtArgs>>): Prisma__GameMoveClient<$Result.GetResult<Prisma.$GameMovePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one GameMove that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {GameMoveFindUniqueOrThrowArgs} args - Arguments to find a GameMove
     * @example
     * // Get one GameMove
     * const gameMove = await prisma.gameMove.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends GameMoveFindUniqueOrThrowArgs>(args: SelectSubset<T, GameMoveFindUniqueOrThrowArgs<ExtArgs>>): Prisma__GameMoveClient<$Result.GetResult<Prisma.$GameMovePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first GameMove that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameMoveFindFirstArgs} args - Arguments to find a GameMove
     * @example
     * // Get one GameMove
     * const gameMove = await prisma.gameMove.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends GameMoveFindFirstArgs>(args?: SelectSubset<T, GameMoveFindFirstArgs<ExtArgs>>): Prisma__GameMoveClient<$Result.GetResult<Prisma.$GameMovePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first GameMove that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameMoveFindFirstOrThrowArgs} args - Arguments to find a GameMove
     * @example
     * // Get one GameMove
     * const gameMove = await prisma.gameMove.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends GameMoveFindFirstOrThrowArgs>(args?: SelectSubset<T, GameMoveFindFirstOrThrowArgs<ExtArgs>>): Prisma__GameMoveClient<$Result.GetResult<Prisma.$GameMovePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more GameMoves that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameMoveFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all GameMoves
     * const gameMoves = await prisma.gameMove.findMany()
     * 
     * // Get first 10 GameMoves
     * const gameMoves = await prisma.gameMove.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const gameMoveWithIdOnly = await prisma.gameMove.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends GameMoveFindManyArgs>(args?: SelectSubset<T, GameMoveFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GameMovePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a GameMove.
     * @param {GameMoveCreateArgs} args - Arguments to create a GameMove.
     * @example
     * // Create one GameMove
     * const GameMove = await prisma.gameMove.create({
     *   data: {
     *     // ... data to create a GameMove
     *   }
     * })
     * 
     */
    create<T extends GameMoveCreateArgs>(args: SelectSubset<T, GameMoveCreateArgs<ExtArgs>>): Prisma__GameMoveClient<$Result.GetResult<Prisma.$GameMovePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many GameMoves.
     * @param {GameMoveCreateManyArgs} args - Arguments to create many GameMoves.
     * @example
     * // Create many GameMoves
     * const gameMove = await prisma.gameMove.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends GameMoveCreateManyArgs>(args?: SelectSubset<T, GameMoveCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many GameMoves and returns the data saved in the database.
     * @param {GameMoveCreateManyAndReturnArgs} args - Arguments to create many GameMoves.
     * @example
     * // Create many GameMoves
     * const gameMove = await prisma.gameMove.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many GameMoves and only return the `id`
     * const gameMoveWithIdOnly = await prisma.gameMove.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends GameMoveCreateManyAndReturnArgs>(args?: SelectSubset<T, GameMoveCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GameMovePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a GameMove.
     * @param {GameMoveDeleteArgs} args - Arguments to delete one GameMove.
     * @example
     * // Delete one GameMove
     * const GameMove = await prisma.gameMove.delete({
     *   where: {
     *     // ... filter to delete one GameMove
     *   }
     * })
     * 
     */
    delete<T extends GameMoveDeleteArgs>(args: SelectSubset<T, GameMoveDeleteArgs<ExtArgs>>): Prisma__GameMoveClient<$Result.GetResult<Prisma.$GameMovePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one GameMove.
     * @param {GameMoveUpdateArgs} args - Arguments to update one GameMove.
     * @example
     * // Update one GameMove
     * const gameMove = await prisma.gameMove.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends GameMoveUpdateArgs>(args: SelectSubset<T, GameMoveUpdateArgs<ExtArgs>>): Prisma__GameMoveClient<$Result.GetResult<Prisma.$GameMovePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more GameMoves.
     * @param {GameMoveDeleteManyArgs} args - Arguments to filter GameMoves to delete.
     * @example
     * // Delete a few GameMoves
     * const { count } = await prisma.gameMove.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends GameMoveDeleteManyArgs>(args?: SelectSubset<T, GameMoveDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more GameMoves.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameMoveUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many GameMoves
     * const gameMove = await prisma.gameMove.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends GameMoveUpdateManyArgs>(args: SelectSubset<T, GameMoveUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more GameMoves and returns the data updated in the database.
     * @param {GameMoveUpdateManyAndReturnArgs} args - Arguments to update many GameMoves.
     * @example
     * // Update many GameMoves
     * const gameMove = await prisma.gameMove.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more GameMoves and only return the `id`
     * const gameMoveWithIdOnly = await prisma.gameMove.updateManyAndReturn({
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
    updateManyAndReturn<T extends GameMoveUpdateManyAndReturnArgs>(args: SelectSubset<T, GameMoveUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GameMovePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one GameMove.
     * @param {GameMoveUpsertArgs} args - Arguments to update or create a GameMove.
     * @example
     * // Update or create a GameMove
     * const gameMove = await prisma.gameMove.upsert({
     *   create: {
     *     // ... data to create a GameMove
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the GameMove we want to update
     *   }
     * })
     */
    upsert<T extends GameMoveUpsertArgs>(args: SelectSubset<T, GameMoveUpsertArgs<ExtArgs>>): Prisma__GameMoveClient<$Result.GetResult<Prisma.$GameMovePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of GameMoves.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameMoveCountArgs} args - Arguments to filter GameMoves to count.
     * @example
     * // Count the number of GameMoves
     * const count = await prisma.gameMove.count({
     *   where: {
     *     // ... the filter for the GameMoves we want to count
     *   }
     * })
    **/
    count<T extends GameMoveCountArgs>(
      args?: Subset<T, GameMoveCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], GameMoveCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a GameMove.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameMoveAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends GameMoveAggregateArgs>(args: Subset<T, GameMoveAggregateArgs>): Prisma.PrismaPromise<GetGameMoveAggregateType<T>>

    /**
     * Group by GameMove.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameMoveGroupByArgs} args - Group by arguments.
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
      T extends GameMoveGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: GameMoveGroupByArgs['orderBy'] }
        : { orderBy?: GameMoveGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, GameMoveGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetGameMoveGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the GameMove model
   */
  readonly fields: GameMoveFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for GameMove.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__GameMoveClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    match<T extends GameMatchDefaultArgs<ExtArgs> = {}>(args?: Subset<T, GameMatchDefaultArgs<ExtArgs>>): Prisma__GameMatchClient<$Result.GetResult<Prisma.$GameMatchPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the GameMove model
   */
  interface GameMoveFieldRefs {
    readonly id: FieldRef<"GameMove", 'String'>
    readonly matchId: FieldRef<"GameMove", 'String'>
    readonly actorId: FieldRef<"GameMove", 'String'>
    readonly idempotencyKey: FieldRef<"GameMove", 'String'>
    readonly turn: FieldRef<"GameMove", 'Int'>
    readonly action: FieldRef<"GameMove", 'Json'>
    readonly resultState: FieldRef<"GameMove", 'Json'>
    readonly createdAt: FieldRef<"GameMove", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * GameMove findUnique
   */
  export type GameMoveFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMove
     */
    select?: GameMoveSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMove
     */
    omit?: GameMoveOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMoveInclude<ExtArgs> | null
    /**
     * Filter, which GameMove to fetch.
     */
    where: GameMoveWhereUniqueInput
  }

  /**
   * GameMove findUniqueOrThrow
   */
  export type GameMoveFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMove
     */
    select?: GameMoveSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMove
     */
    omit?: GameMoveOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMoveInclude<ExtArgs> | null
    /**
     * Filter, which GameMove to fetch.
     */
    where: GameMoveWhereUniqueInput
  }

  /**
   * GameMove findFirst
   */
  export type GameMoveFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMove
     */
    select?: GameMoveSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMove
     */
    omit?: GameMoveOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMoveInclude<ExtArgs> | null
    /**
     * Filter, which GameMove to fetch.
     */
    where?: GameMoveWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameMoves to fetch.
     */
    orderBy?: GameMoveOrderByWithRelationInput | GameMoveOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for GameMoves.
     */
    cursor?: GameMoveWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameMoves from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameMoves.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of GameMoves.
     */
    distinct?: GameMoveScalarFieldEnum | GameMoveScalarFieldEnum[]
  }

  /**
   * GameMove findFirstOrThrow
   */
  export type GameMoveFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMove
     */
    select?: GameMoveSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMove
     */
    omit?: GameMoveOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMoveInclude<ExtArgs> | null
    /**
     * Filter, which GameMove to fetch.
     */
    where?: GameMoveWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameMoves to fetch.
     */
    orderBy?: GameMoveOrderByWithRelationInput | GameMoveOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for GameMoves.
     */
    cursor?: GameMoveWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameMoves from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameMoves.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of GameMoves.
     */
    distinct?: GameMoveScalarFieldEnum | GameMoveScalarFieldEnum[]
  }

  /**
   * GameMove findMany
   */
  export type GameMoveFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMove
     */
    select?: GameMoveSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMove
     */
    omit?: GameMoveOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMoveInclude<ExtArgs> | null
    /**
     * Filter, which GameMoves to fetch.
     */
    where?: GameMoveWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameMoves to fetch.
     */
    orderBy?: GameMoveOrderByWithRelationInput | GameMoveOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing GameMoves.
     */
    cursor?: GameMoveWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameMoves from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameMoves.
     */
    skip?: number
    distinct?: GameMoveScalarFieldEnum | GameMoveScalarFieldEnum[]
  }

  /**
   * GameMove create
   */
  export type GameMoveCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMove
     */
    select?: GameMoveSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMove
     */
    omit?: GameMoveOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMoveInclude<ExtArgs> | null
    /**
     * The data needed to create a GameMove.
     */
    data: XOR<GameMoveCreateInput, GameMoveUncheckedCreateInput>
  }

  /**
   * GameMove createMany
   */
  export type GameMoveCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many GameMoves.
     */
    data: GameMoveCreateManyInput | GameMoveCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * GameMove createManyAndReturn
   */
  export type GameMoveCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMove
     */
    select?: GameMoveSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the GameMove
     */
    omit?: GameMoveOmit<ExtArgs> | null
    /**
     * The data used to create many GameMoves.
     */
    data: GameMoveCreateManyInput | GameMoveCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMoveIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * GameMove update
   */
  export type GameMoveUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMove
     */
    select?: GameMoveSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMove
     */
    omit?: GameMoveOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMoveInclude<ExtArgs> | null
    /**
     * The data needed to update a GameMove.
     */
    data: XOR<GameMoveUpdateInput, GameMoveUncheckedUpdateInput>
    /**
     * Choose, which GameMove to update.
     */
    where: GameMoveWhereUniqueInput
  }

  /**
   * GameMove updateMany
   */
  export type GameMoveUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update GameMoves.
     */
    data: XOR<GameMoveUpdateManyMutationInput, GameMoveUncheckedUpdateManyInput>
    /**
     * Filter which GameMoves to update
     */
    where?: GameMoveWhereInput
    /**
     * Limit how many GameMoves to update.
     */
    limit?: number
  }

  /**
   * GameMove updateManyAndReturn
   */
  export type GameMoveUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMove
     */
    select?: GameMoveSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the GameMove
     */
    omit?: GameMoveOmit<ExtArgs> | null
    /**
     * The data used to update GameMoves.
     */
    data: XOR<GameMoveUpdateManyMutationInput, GameMoveUncheckedUpdateManyInput>
    /**
     * Filter which GameMoves to update
     */
    where?: GameMoveWhereInput
    /**
     * Limit how many GameMoves to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMoveIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * GameMove upsert
   */
  export type GameMoveUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMove
     */
    select?: GameMoveSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMove
     */
    omit?: GameMoveOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMoveInclude<ExtArgs> | null
    /**
     * The filter to search for the GameMove to update in case it exists.
     */
    where: GameMoveWhereUniqueInput
    /**
     * In case the GameMove found by the `where` argument doesn't exist, create a new GameMove with this data.
     */
    create: XOR<GameMoveCreateInput, GameMoveUncheckedCreateInput>
    /**
     * In case the GameMove was found with the provided `where` argument, update it with this data.
     */
    update: XOR<GameMoveUpdateInput, GameMoveUncheckedUpdateInput>
  }

  /**
   * GameMove delete
   */
  export type GameMoveDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMove
     */
    select?: GameMoveSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMove
     */
    omit?: GameMoveOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMoveInclude<ExtArgs> | null
    /**
     * Filter which GameMove to delete.
     */
    where: GameMoveWhereUniqueInput
  }

  /**
   * GameMove deleteMany
   */
  export type GameMoveDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which GameMoves to delete
     */
    where?: GameMoveWhereInput
    /**
     * Limit how many GameMoves to delete.
     */
    limit?: number
  }

  /**
   * GameMove without action
   */
  export type GameMoveDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameMove
     */
    select?: GameMoveSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameMove
     */
    omit?: GameMoveOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: GameMoveInclude<ExtArgs> | null
  }


  /**
   * Model PlayerRating
   */

  export type AggregatePlayerRating = {
    _count: PlayerRatingCountAggregateOutputType | null
    _avg: PlayerRatingAvgAggregateOutputType | null
    _sum: PlayerRatingSumAggregateOutputType | null
    _min: PlayerRatingMinAggregateOutputType | null
    _max: PlayerRatingMaxAggregateOutputType | null
  }

  export type PlayerRatingAvgAggregateOutputType = {
    elo: number | null
    wins: number | null
    losses: number | null
    draws: number | null
    gamesPlayed: number | null
  }

  export type PlayerRatingSumAggregateOutputType = {
    elo: number | null
    wins: number | null
    losses: number | null
    draws: number | null
    gamesPlayed: number | null
  }

  export type PlayerRatingMinAggregateOutputType = {
    userId: string | null
    kind: string | null
    elo: number | null
    wins: number | null
    losses: number | null
    draws: number | null
    gamesPlayed: number | null
    updatedAt: Date | null
  }

  export type PlayerRatingMaxAggregateOutputType = {
    userId: string | null
    kind: string | null
    elo: number | null
    wins: number | null
    losses: number | null
    draws: number | null
    gamesPlayed: number | null
    updatedAt: Date | null
  }

  export type PlayerRatingCountAggregateOutputType = {
    userId: number
    kind: number
    elo: number
    wins: number
    losses: number
    draws: number
    gamesPlayed: number
    updatedAt: number
    _all: number
  }


  export type PlayerRatingAvgAggregateInputType = {
    elo?: true
    wins?: true
    losses?: true
    draws?: true
    gamesPlayed?: true
  }

  export type PlayerRatingSumAggregateInputType = {
    elo?: true
    wins?: true
    losses?: true
    draws?: true
    gamesPlayed?: true
  }

  export type PlayerRatingMinAggregateInputType = {
    userId?: true
    kind?: true
    elo?: true
    wins?: true
    losses?: true
    draws?: true
    gamesPlayed?: true
    updatedAt?: true
  }

  export type PlayerRatingMaxAggregateInputType = {
    userId?: true
    kind?: true
    elo?: true
    wins?: true
    losses?: true
    draws?: true
    gamesPlayed?: true
    updatedAt?: true
  }

  export type PlayerRatingCountAggregateInputType = {
    userId?: true
    kind?: true
    elo?: true
    wins?: true
    losses?: true
    draws?: true
    gamesPlayed?: true
    updatedAt?: true
    _all?: true
  }

  export type PlayerRatingAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PlayerRating to aggregate.
     */
    where?: PlayerRatingWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayerRatings to fetch.
     */
    orderBy?: PlayerRatingOrderByWithRelationInput | PlayerRatingOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: PlayerRatingWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayerRatings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayerRatings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned PlayerRatings
    **/
    _count?: true | PlayerRatingCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: PlayerRatingAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: PlayerRatingSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: PlayerRatingMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: PlayerRatingMaxAggregateInputType
  }

  export type GetPlayerRatingAggregateType<T extends PlayerRatingAggregateArgs> = {
        [P in keyof T & keyof AggregatePlayerRating]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregatePlayerRating[P]>
      : GetScalarType<T[P], AggregatePlayerRating[P]>
  }




  export type PlayerRatingGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PlayerRatingWhereInput
    orderBy?: PlayerRatingOrderByWithAggregationInput | PlayerRatingOrderByWithAggregationInput[]
    by: PlayerRatingScalarFieldEnum[] | PlayerRatingScalarFieldEnum
    having?: PlayerRatingScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: PlayerRatingCountAggregateInputType | true
    _avg?: PlayerRatingAvgAggregateInputType
    _sum?: PlayerRatingSumAggregateInputType
    _min?: PlayerRatingMinAggregateInputType
    _max?: PlayerRatingMaxAggregateInputType
  }

  export type PlayerRatingGroupByOutputType = {
    userId: string
    kind: string
    elo: number
    wins: number
    losses: number
    draws: number
    gamesPlayed: number
    updatedAt: Date
    _count: PlayerRatingCountAggregateOutputType | null
    _avg: PlayerRatingAvgAggregateOutputType | null
    _sum: PlayerRatingSumAggregateOutputType | null
    _min: PlayerRatingMinAggregateOutputType | null
    _max: PlayerRatingMaxAggregateOutputType | null
  }

  type GetPlayerRatingGroupByPayload<T extends PlayerRatingGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<PlayerRatingGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof PlayerRatingGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], PlayerRatingGroupByOutputType[P]>
            : GetScalarType<T[P], PlayerRatingGroupByOutputType[P]>
        }
      >
    >


  export type PlayerRatingSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    kind?: boolean
    elo?: boolean
    wins?: boolean
    losses?: boolean
    draws?: boolean
    gamesPlayed?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["playerRating"]>

  export type PlayerRatingSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    kind?: boolean
    elo?: boolean
    wins?: boolean
    losses?: boolean
    draws?: boolean
    gamesPlayed?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["playerRating"]>

  export type PlayerRatingSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    userId?: boolean
    kind?: boolean
    elo?: boolean
    wins?: boolean
    losses?: boolean
    draws?: boolean
    gamesPlayed?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["playerRating"]>

  export type PlayerRatingSelectScalar = {
    userId?: boolean
    kind?: boolean
    elo?: boolean
    wins?: boolean
    losses?: boolean
    draws?: boolean
    gamesPlayed?: boolean
    updatedAt?: boolean
  }

  export type PlayerRatingOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"userId" | "kind" | "elo" | "wins" | "losses" | "draws" | "gamesPlayed" | "updatedAt", ExtArgs["result"]["playerRating"]>

  export type $PlayerRatingPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "PlayerRating"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      userId: string
      kind: string
      elo: number
      wins: number
      losses: number
      draws: number
      gamesPlayed: number
      updatedAt: Date
    }, ExtArgs["result"]["playerRating"]>
    composites: {}
  }

  type PlayerRatingGetPayload<S extends boolean | null | undefined | PlayerRatingDefaultArgs> = $Result.GetResult<Prisma.$PlayerRatingPayload, S>

  type PlayerRatingCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<PlayerRatingFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: PlayerRatingCountAggregateInputType | true
    }

  export interface PlayerRatingDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['PlayerRating'], meta: { name: 'PlayerRating' } }
    /**
     * Find zero or one PlayerRating that matches the filter.
     * @param {PlayerRatingFindUniqueArgs} args - Arguments to find a PlayerRating
     * @example
     * // Get one PlayerRating
     * const playerRating = await prisma.playerRating.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends PlayerRatingFindUniqueArgs>(args: SelectSubset<T, PlayerRatingFindUniqueArgs<ExtArgs>>): Prisma__PlayerRatingClient<$Result.GetResult<Prisma.$PlayerRatingPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one PlayerRating that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {PlayerRatingFindUniqueOrThrowArgs} args - Arguments to find a PlayerRating
     * @example
     * // Get one PlayerRating
     * const playerRating = await prisma.playerRating.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends PlayerRatingFindUniqueOrThrowArgs>(args: SelectSubset<T, PlayerRatingFindUniqueOrThrowArgs<ExtArgs>>): Prisma__PlayerRatingClient<$Result.GetResult<Prisma.$PlayerRatingPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PlayerRating that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayerRatingFindFirstArgs} args - Arguments to find a PlayerRating
     * @example
     * // Get one PlayerRating
     * const playerRating = await prisma.playerRating.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends PlayerRatingFindFirstArgs>(args?: SelectSubset<T, PlayerRatingFindFirstArgs<ExtArgs>>): Prisma__PlayerRatingClient<$Result.GetResult<Prisma.$PlayerRatingPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PlayerRating that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayerRatingFindFirstOrThrowArgs} args - Arguments to find a PlayerRating
     * @example
     * // Get one PlayerRating
     * const playerRating = await prisma.playerRating.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends PlayerRatingFindFirstOrThrowArgs>(args?: SelectSubset<T, PlayerRatingFindFirstOrThrowArgs<ExtArgs>>): Prisma__PlayerRatingClient<$Result.GetResult<Prisma.$PlayerRatingPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more PlayerRatings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayerRatingFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all PlayerRatings
     * const playerRatings = await prisma.playerRating.findMany()
     * 
     * // Get first 10 PlayerRatings
     * const playerRatings = await prisma.playerRating.findMany({ take: 10 })
     * 
     * // Only select the `userId`
     * const playerRatingWithUserIdOnly = await prisma.playerRating.findMany({ select: { userId: true } })
     * 
     */
    findMany<T extends PlayerRatingFindManyArgs>(args?: SelectSubset<T, PlayerRatingFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayerRatingPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a PlayerRating.
     * @param {PlayerRatingCreateArgs} args - Arguments to create a PlayerRating.
     * @example
     * // Create one PlayerRating
     * const PlayerRating = await prisma.playerRating.create({
     *   data: {
     *     // ... data to create a PlayerRating
     *   }
     * })
     * 
     */
    create<T extends PlayerRatingCreateArgs>(args: SelectSubset<T, PlayerRatingCreateArgs<ExtArgs>>): Prisma__PlayerRatingClient<$Result.GetResult<Prisma.$PlayerRatingPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many PlayerRatings.
     * @param {PlayerRatingCreateManyArgs} args - Arguments to create many PlayerRatings.
     * @example
     * // Create many PlayerRatings
     * const playerRating = await prisma.playerRating.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends PlayerRatingCreateManyArgs>(args?: SelectSubset<T, PlayerRatingCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many PlayerRatings and returns the data saved in the database.
     * @param {PlayerRatingCreateManyAndReturnArgs} args - Arguments to create many PlayerRatings.
     * @example
     * // Create many PlayerRatings
     * const playerRating = await prisma.playerRating.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many PlayerRatings and only return the `userId`
     * const playerRatingWithUserIdOnly = await prisma.playerRating.createManyAndReturn({
     *   select: { userId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends PlayerRatingCreateManyAndReturnArgs>(args?: SelectSubset<T, PlayerRatingCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayerRatingPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a PlayerRating.
     * @param {PlayerRatingDeleteArgs} args - Arguments to delete one PlayerRating.
     * @example
     * // Delete one PlayerRating
     * const PlayerRating = await prisma.playerRating.delete({
     *   where: {
     *     // ... filter to delete one PlayerRating
     *   }
     * })
     * 
     */
    delete<T extends PlayerRatingDeleteArgs>(args: SelectSubset<T, PlayerRatingDeleteArgs<ExtArgs>>): Prisma__PlayerRatingClient<$Result.GetResult<Prisma.$PlayerRatingPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one PlayerRating.
     * @param {PlayerRatingUpdateArgs} args - Arguments to update one PlayerRating.
     * @example
     * // Update one PlayerRating
     * const playerRating = await prisma.playerRating.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends PlayerRatingUpdateArgs>(args: SelectSubset<T, PlayerRatingUpdateArgs<ExtArgs>>): Prisma__PlayerRatingClient<$Result.GetResult<Prisma.$PlayerRatingPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more PlayerRatings.
     * @param {PlayerRatingDeleteManyArgs} args - Arguments to filter PlayerRatings to delete.
     * @example
     * // Delete a few PlayerRatings
     * const { count } = await prisma.playerRating.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends PlayerRatingDeleteManyArgs>(args?: SelectSubset<T, PlayerRatingDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PlayerRatings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayerRatingUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many PlayerRatings
     * const playerRating = await prisma.playerRating.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends PlayerRatingUpdateManyArgs>(args: SelectSubset<T, PlayerRatingUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PlayerRatings and returns the data updated in the database.
     * @param {PlayerRatingUpdateManyAndReturnArgs} args - Arguments to update many PlayerRatings.
     * @example
     * // Update many PlayerRatings
     * const playerRating = await prisma.playerRating.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more PlayerRatings and only return the `userId`
     * const playerRatingWithUserIdOnly = await prisma.playerRating.updateManyAndReturn({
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
    updateManyAndReturn<T extends PlayerRatingUpdateManyAndReturnArgs>(args: SelectSubset<T, PlayerRatingUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayerRatingPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one PlayerRating.
     * @param {PlayerRatingUpsertArgs} args - Arguments to update or create a PlayerRating.
     * @example
     * // Update or create a PlayerRating
     * const playerRating = await prisma.playerRating.upsert({
     *   create: {
     *     // ... data to create a PlayerRating
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the PlayerRating we want to update
     *   }
     * })
     */
    upsert<T extends PlayerRatingUpsertArgs>(args: SelectSubset<T, PlayerRatingUpsertArgs<ExtArgs>>): Prisma__PlayerRatingClient<$Result.GetResult<Prisma.$PlayerRatingPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of PlayerRatings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayerRatingCountArgs} args - Arguments to filter PlayerRatings to count.
     * @example
     * // Count the number of PlayerRatings
     * const count = await prisma.playerRating.count({
     *   where: {
     *     // ... the filter for the PlayerRatings we want to count
     *   }
     * })
    **/
    count<T extends PlayerRatingCountArgs>(
      args?: Subset<T, PlayerRatingCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], PlayerRatingCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a PlayerRating.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayerRatingAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends PlayerRatingAggregateArgs>(args: Subset<T, PlayerRatingAggregateArgs>): Prisma.PrismaPromise<GetPlayerRatingAggregateType<T>>

    /**
     * Group by PlayerRating.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayerRatingGroupByArgs} args - Group by arguments.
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
      T extends PlayerRatingGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: PlayerRatingGroupByArgs['orderBy'] }
        : { orderBy?: PlayerRatingGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, PlayerRatingGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetPlayerRatingGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the PlayerRating model
   */
  readonly fields: PlayerRatingFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for PlayerRating.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__PlayerRatingClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the PlayerRating model
   */
  interface PlayerRatingFieldRefs {
    readonly userId: FieldRef<"PlayerRating", 'String'>
    readonly kind: FieldRef<"PlayerRating", 'String'>
    readonly elo: FieldRef<"PlayerRating", 'Int'>
    readonly wins: FieldRef<"PlayerRating", 'Int'>
    readonly losses: FieldRef<"PlayerRating", 'Int'>
    readonly draws: FieldRef<"PlayerRating", 'Int'>
    readonly gamesPlayed: FieldRef<"PlayerRating", 'Int'>
    readonly updatedAt: FieldRef<"PlayerRating", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * PlayerRating findUnique
   */
  export type PlayerRatingFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayerRating
     */
    select?: PlayerRatingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayerRating
     */
    omit?: PlayerRatingOmit<ExtArgs> | null
    /**
     * Filter, which PlayerRating to fetch.
     */
    where: PlayerRatingWhereUniqueInput
  }

  /**
   * PlayerRating findUniqueOrThrow
   */
  export type PlayerRatingFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayerRating
     */
    select?: PlayerRatingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayerRating
     */
    omit?: PlayerRatingOmit<ExtArgs> | null
    /**
     * Filter, which PlayerRating to fetch.
     */
    where: PlayerRatingWhereUniqueInput
  }

  /**
   * PlayerRating findFirst
   */
  export type PlayerRatingFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayerRating
     */
    select?: PlayerRatingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayerRating
     */
    omit?: PlayerRatingOmit<ExtArgs> | null
    /**
     * Filter, which PlayerRating to fetch.
     */
    where?: PlayerRatingWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayerRatings to fetch.
     */
    orderBy?: PlayerRatingOrderByWithRelationInput | PlayerRatingOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PlayerRatings.
     */
    cursor?: PlayerRatingWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayerRatings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayerRatings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PlayerRatings.
     */
    distinct?: PlayerRatingScalarFieldEnum | PlayerRatingScalarFieldEnum[]
  }

  /**
   * PlayerRating findFirstOrThrow
   */
  export type PlayerRatingFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayerRating
     */
    select?: PlayerRatingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayerRating
     */
    omit?: PlayerRatingOmit<ExtArgs> | null
    /**
     * Filter, which PlayerRating to fetch.
     */
    where?: PlayerRatingWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayerRatings to fetch.
     */
    orderBy?: PlayerRatingOrderByWithRelationInput | PlayerRatingOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PlayerRatings.
     */
    cursor?: PlayerRatingWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayerRatings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayerRatings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PlayerRatings.
     */
    distinct?: PlayerRatingScalarFieldEnum | PlayerRatingScalarFieldEnum[]
  }

  /**
   * PlayerRating findMany
   */
  export type PlayerRatingFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayerRating
     */
    select?: PlayerRatingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayerRating
     */
    omit?: PlayerRatingOmit<ExtArgs> | null
    /**
     * Filter, which PlayerRatings to fetch.
     */
    where?: PlayerRatingWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayerRatings to fetch.
     */
    orderBy?: PlayerRatingOrderByWithRelationInput | PlayerRatingOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing PlayerRatings.
     */
    cursor?: PlayerRatingWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayerRatings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayerRatings.
     */
    skip?: number
    distinct?: PlayerRatingScalarFieldEnum | PlayerRatingScalarFieldEnum[]
  }

  /**
   * PlayerRating create
   */
  export type PlayerRatingCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayerRating
     */
    select?: PlayerRatingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayerRating
     */
    omit?: PlayerRatingOmit<ExtArgs> | null
    /**
     * The data needed to create a PlayerRating.
     */
    data: XOR<PlayerRatingCreateInput, PlayerRatingUncheckedCreateInput>
  }

  /**
   * PlayerRating createMany
   */
  export type PlayerRatingCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many PlayerRatings.
     */
    data: PlayerRatingCreateManyInput | PlayerRatingCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * PlayerRating createManyAndReturn
   */
  export type PlayerRatingCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayerRating
     */
    select?: PlayerRatingSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PlayerRating
     */
    omit?: PlayerRatingOmit<ExtArgs> | null
    /**
     * The data used to create many PlayerRatings.
     */
    data: PlayerRatingCreateManyInput | PlayerRatingCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * PlayerRating update
   */
  export type PlayerRatingUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayerRating
     */
    select?: PlayerRatingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayerRating
     */
    omit?: PlayerRatingOmit<ExtArgs> | null
    /**
     * The data needed to update a PlayerRating.
     */
    data: XOR<PlayerRatingUpdateInput, PlayerRatingUncheckedUpdateInput>
    /**
     * Choose, which PlayerRating to update.
     */
    where: PlayerRatingWhereUniqueInput
  }

  /**
   * PlayerRating updateMany
   */
  export type PlayerRatingUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update PlayerRatings.
     */
    data: XOR<PlayerRatingUpdateManyMutationInput, PlayerRatingUncheckedUpdateManyInput>
    /**
     * Filter which PlayerRatings to update
     */
    where?: PlayerRatingWhereInput
    /**
     * Limit how many PlayerRatings to update.
     */
    limit?: number
  }

  /**
   * PlayerRating updateManyAndReturn
   */
  export type PlayerRatingUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayerRating
     */
    select?: PlayerRatingSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PlayerRating
     */
    omit?: PlayerRatingOmit<ExtArgs> | null
    /**
     * The data used to update PlayerRatings.
     */
    data: XOR<PlayerRatingUpdateManyMutationInput, PlayerRatingUncheckedUpdateManyInput>
    /**
     * Filter which PlayerRatings to update
     */
    where?: PlayerRatingWhereInput
    /**
     * Limit how many PlayerRatings to update.
     */
    limit?: number
  }

  /**
   * PlayerRating upsert
   */
  export type PlayerRatingUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayerRating
     */
    select?: PlayerRatingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayerRating
     */
    omit?: PlayerRatingOmit<ExtArgs> | null
    /**
     * The filter to search for the PlayerRating to update in case it exists.
     */
    where: PlayerRatingWhereUniqueInput
    /**
     * In case the PlayerRating found by the `where` argument doesn't exist, create a new PlayerRating with this data.
     */
    create: XOR<PlayerRatingCreateInput, PlayerRatingUncheckedCreateInput>
    /**
     * In case the PlayerRating was found with the provided `where` argument, update it with this data.
     */
    update: XOR<PlayerRatingUpdateInput, PlayerRatingUncheckedUpdateInput>
  }

  /**
   * PlayerRating delete
   */
  export type PlayerRatingDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayerRating
     */
    select?: PlayerRatingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayerRating
     */
    omit?: PlayerRatingOmit<ExtArgs> | null
    /**
     * Filter which PlayerRating to delete.
     */
    where: PlayerRatingWhereUniqueInput
  }

  /**
   * PlayerRating deleteMany
   */
  export type PlayerRatingDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PlayerRatings to delete
     */
    where?: PlayerRatingWhereInput
    /**
     * Limit how many PlayerRatings to delete.
     */
    limit?: number
  }

  /**
   * PlayerRating without action
   */
  export type PlayerRatingDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayerRating
     */
    select?: PlayerRatingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayerRating
     */
    omit?: PlayerRatingOmit<ExtArgs> | null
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
   * Model GameOperation
   */

  export type AggregateGameOperation = {
    _count: GameOperationCountAggregateOutputType | null
    _min: GameOperationMinAggregateOutputType | null
    _max: GameOperationMaxAggregateOutputType | null
  }

  export type GameOperationMinAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    matchId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type GameOperationMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    idempotencyKey: string | null
    matchId: string | null
    action: string | null
    createdAt: Date | null
  }

  export type GameOperationCountAggregateOutputType = {
    id: number
    userId: number
    idempotencyKey: number
    matchId: number
    action: number
    createdAt: number
    _all: number
  }


  export type GameOperationMinAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    matchId?: true
    action?: true
    createdAt?: true
  }

  export type GameOperationMaxAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    matchId?: true
    action?: true
    createdAt?: true
  }

  export type GameOperationCountAggregateInputType = {
    id?: true
    userId?: true
    idempotencyKey?: true
    matchId?: true
    action?: true
    createdAt?: true
    _all?: true
  }

  export type GameOperationAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which GameOperation to aggregate.
     */
    where?: GameOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameOperations to fetch.
     */
    orderBy?: GameOperationOrderByWithRelationInput | GameOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: GameOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned GameOperations
    **/
    _count?: true | GameOperationCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: GameOperationMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: GameOperationMaxAggregateInputType
  }

  export type GetGameOperationAggregateType<T extends GameOperationAggregateArgs> = {
        [P in keyof T & keyof AggregateGameOperation]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateGameOperation[P]>
      : GetScalarType<T[P], AggregateGameOperation[P]>
  }




  export type GameOperationGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: GameOperationWhereInput
    orderBy?: GameOperationOrderByWithAggregationInput | GameOperationOrderByWithAggregationInput[]
    by: GameOperationScalarFieldEnum[] | GameOperationScalarFieldEnum
    having?: GameOperationScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: GameOperationCountAggregateInputType | true
    _min?: GameOperationMinAggregateInputType
    _max?: GameOperationMaxAggregateInputType
  }

  export type GameOperationGroupByOutputType = {
    id: string
    userId: string
    idempotencyKey: string
    matchId: string
    action: string
    createdAt: Date
    _count: GameOperationCountAggregateOutputType | null
    _min: GameOperationMinAggregateOutputType | null
    _max: GameOperationMaxAggregateOutputType | null
  }

  type GetGameOperationGroupByPayload<T extends GameOperationGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<GameOperationGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof GameOperationGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], GameOperationGroupByOutputType[P]>
            : GetScalarType<T[P], GameOperationGroupByOutputType[P]>
        }
      >
    >


  export type GameOperationSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    matchId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["gameOperation"]>

  export type GameOperationSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    matchId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["gameOperation"]>

  export type GameOperationSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    matchId?: boolean
    action?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["gameOperation"]>

  export type GameOperationSelectScalar = {
    id?: boolean
    userId?: boolean
    idempotencyKey?: boolean
    matchId?: boolean
    action?: boolean
    createdAt?: boolean
  }

  export type GameOperationOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "idempotencyKey" | "matchId" | "action" | "createdAt", ExtArgs["result"]["gameOperation"]>

  export type $GameOperationPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "GameOperation"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      idempotencyKey: string
      matchId: string
      action: string
      createdAt: Date
    }, ExtArgs["result"]["gameOperation"]>
    composites: {}
  }

  type GameOperationGetPayload<S extends boolean | null | undefined | GameOperationDefaultArgs> = $Result.GetResult<Prisma.$GameOperationPayload, S>

  type GameOperationCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<GameOperationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: GameOperationCountAggregateInputType | true
    }

  export interface GameOperationDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['GameOperation'], meta: { name: 'GameOperation' } }
    /**
     * Find zero or one GameOperation that matches the filter.
     * @param {GameOperationFindUniqueArgs} args - Arguments to find a GameOperation
     * @example
     * // Get one GameOperation
     * const gameOperation = await prisma.gameOperation.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends GameOperationFindUniqueArgs>(args: SelectSubset<T, GameOperationFindUniqueArgs<ExtArgs>>): Prisma__GameOperationClient<$Result.GetResult<Prisma.$GameOperationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one GameOperation that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {GameOperationFindUniqueOrThrowArgs} args - Arguments to find a GameOperation
     * @example
     * // Get one GameOperation
     * const gameOperation = await prisma.gameOperation.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends GameOperationFindUniqueOrThrowArgs>(args: SelectSubset<T, GameOperationFindUniqueOrThrowArgs<ExtArgs>>): Prisma__GameOperationClient<$Result.GetResult<Prisma.$GameOperationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first GameOperation that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameOperationFindFirstArgs} args - Arguments to find a GameOperation
     * @example
     * // Get one GameOperation
     * const gameOperation = await prisma.gameOperation.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends GameOperationFindFirstArgs>(args?: SelectSubset<T, GameOperationFindFirstArgs<ExtArgs>>): Prisma__GameOperationClient<$Result.GetResult<Prisma.$GameOperationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first GameOperation that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameOperationFindFirstOrThrowArgs} args - Arguments to find a GameOperation
     * @example
     * // Get one GameOperation
     * const gameOperation = await prisma.gameOperation.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends GameOperationFindFirstOrThrowArgs>(args?: SelectSubset<T, GameOperationFindFirstOrThrowArgs<ExtArgs>>): Prisma__GameOperationClient<$Result.GetResult<Prisma.$GameOperationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more GameOperations that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameOperationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all GameOperations
     * const gameOperations = await prisma.gameOperation.findMany()
     * 
     * // Get first 10 GameOperations
     * const gameOperations = await prisma.gameOperation.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const gameOperationWithIdOnly = await prisma.gameOperation.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends GameOperationFindManyArgs>(args?: SelectSubset<T, GameOperationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GameOperationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a GameOperation.
     * @param {GameOperationCreateArgs} args - Arguments to create a GameOperation.
     * @example
     * // Create one GameOperation
     * const GameOperation = await prisma.gameOperation.create({
     *   data: {
     *     // ... data to create a GameOperation
     *   }
     * })
     * 
     */
    create<T extends GameOperationCreateArgs>(args: SelectSubset<T, GameOperationCreateArgs<ExtArgs>>): Prisma__GameOperationClient<$Result.GetResult<Prisma.$GameOperationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many GameOperations.
     * @param {GameOperationCreateManyArgs} args - Arguments to create many GameOperations.
     * @example
     * // Create many GameOperations
     * const gameOperation = await prisma.gameOperation.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends GameOperationCreateManyArgs>(args?: SelectSubset<T, GameOperationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many GameOperations and returns the data saved in the database.
     * @param {GameOperationCreateManyAndReturnArgs} args - Arguments to create many GameOperations.
     * @example
     * // Create many GameOperations
     * const gameOperation = await prisma.gameOperation.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many GameOperations and only return the `id`
     * const gameOperationWithIdOnly = await prisma.gameOperation.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends GameOperationCreateManyAndReturnArgs>(args?: SelectSubset<T, GameOperationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GameOperationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a GameOperation.
     * @param {GameOperationDeleteArgs} args - Arguments to delete one GameOperation.
     * @example
     * // Delete one GameOperation
     * const GameOperation = await prisma.gameOperation.delete({
     *   where: {
     *     // ... filter to delete one GameOperation
     *   }
     * })
     * 
     */
    delete<T extends GameOperationDeleteArgs>(args: SelectSubset<T, GameOperationDeleteArgs<ExtArgs>>): Prisma__GameOperationClient<$Result.GetResult<Prisma.$GameOperationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one GameOperation.
     * @param {GameOperationUpdateArgs} args - Arguments to update one GameOperation.
     * @example
     * // Update one GameOperation
     * const gameOperation = await prisma.gameOperation.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends GameOperationUpdateArgs>(args: SelectSubset<T, GameOperationUpdateArgs<ExtArgs>>): Prisma__GameOperationClient<$Result.GetResult<Prisma.$GameOperationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more GameOperations.
     * @param {GameOperationDeleteManyArgs} args - Arguments to filter GameOperations to delete.
     * @example
     * // Delete a few GameOperations
     * const { count } = await prisma.gameOperation.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends GameOperationDeleteManyArgs>(args?: SelectSubset<T, GameOperationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more GameOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameOperationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many GameOperations
     * const gameOperation = await prisma.gameOperation.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends GameOperationUpdateManyArgs>(args: SelectSubset<T, GameOperationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more GameOperations and returns the data updated in the database.
     * @param {GameOperationUpdateManyAndReturnArgs} args - Arguments to update many GameOperations.
     * @example
     * // Update many GameOperations
     * const gameOperation = await prisma.gameOperation.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more GameOperations and only return the `id`
     * const gameOperationWithIdOnly = await prisma.gameOperation.updateManyAndReturn({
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
    updateManyAndReturn<T extends GameOperationUpdateManyAndReturnArgs>(args: SelectSubset<T, GameOperationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$GameOperationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one GameOperation.
     * @param {GameOperationUpsertArgs} args - Arguments to update or create a GameOperation.
     * @example
     * // Update or create a GameOperation
     * const gameOperation = await prisma.gameOperation.upsert({
     *   create: {
     *     // ... data to create a GameOperation
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the GameOperation we want to update
     *   }
     * })
     */
    upsert<T extends GameOperationUpsertArgs>(args: SelectSubset<T, GameOperationUpsertArgs<ExtArgs>>): Prisma__GameOperationClient<$Result.GetResult<Prisma.$GameOperationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of GameOperations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameOperationCountArgs} args - Arguments to filter GameOperations to count.
     * @example
     * // Count the number of GameOperations
     * const count = await prisma.gameOperation.count({
     *   where: {
     *     // ... the filter for the GameOperations we want to count
     *   }
     * })
    **/
    count<T extends GameOperationCountArgs>(
      args?: Subset<T, GameOperationCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], GameOperationCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a GameOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameOperationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends GameOperationAggregateArgs>(args: Subset<T, GameOperationAggregateArgs>): Prisma.PrismaPromise<GetGameOperationAggregateType<T>>

    /**
     * Group by GameOperation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {GameOperationGroupByArgs} args - Group by arguments.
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
      T extends GameOperationGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: GameOperationGroupByArgs['orderBy'] }
        : { orderBy?: GameOperationGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, GameOperationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetGameOperationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the GameOperation model
   */
  readonly fields: GameOperationFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for GameOperation.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__GameOperationClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the GameOperation model
   */
  interface GameOperationFieldRefs {
    readonly id: FieldRef<"GameOperation", 'String'>
    readonly userId: FieldRef<"GameOperation", 'String'>
    readonly idempotencyKey: FieldRef<"GameOperation", 'String'>
    readonly matchId: FieldRef<"GameOperation", 'String'>
    readonly action: FieldRef<"GameOperation", 'String'>
    readonly createdAt: FieldRef<"GameOperation", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * GameOperation findUnique
   */
  export type GameOperationFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameOperation
     */
    select?: GameOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameOperation
     */
    omit?: GameOperationOmit<ExtArgs> | null
    /**
     * Filter, which GameOperation to fetch.
     */
    where: GameOperationWhereUniqueInput
  }

  /**
   * GameOperation findUniqueOrThrow
   */
  export type GameOperationFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameOperation
     */
    select?: GameOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameOperation
     */
    omit?: GameOperationOmit<ExtArgs> | null
    /**
     * Filter, which GameOperation to fetch.
     */
    where: GameOperationWhereUniqueInput
  }

  /**
   * GameOperation findFirst
   */
  export type GameOperationFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameOperation
     */
    select?: GameOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameOperation
     */
    omit?: GameOperationOmit<ExtArgs> | null
    /**
     * Filter, which GameOperation to fetch.
     */
    where?: GameOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameOperations to fetch.
     */
    orderBy?: GameOperationOrderByWithRelationInput | GameOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for GameOperations.
     */
    cursor?: GameOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of GameOperations.
     */
    distinct?: GameOperationScalarFieldEnum | GameOperationScalarFieldEnum[]
  }

  /**
   * GameOperation findFirstOrThrow
   */
  export type GameOperationFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameOperation
     */
    select?: GameOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameOperation
     */
    omit?: GameOperationOmit<ExtArgs> | null
    /**
     * Filter, which GameOperation to fetch.
     */
    where?: GameOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameOperations to fetch.
     */
    orderBy?: GameOperationOrderByWithRelationInput | GameOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for GameOperations.
     */
    cursor?: GameOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameOperations.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of GameOperations.
     */
    distinct?: GameOperationScalarFieldEnum | GameOperationScalarFieldEnum[]
  }

  /**
   * GameOperation findMany
   */
  export type GameOperationFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameOperation
     */
    select?: GameOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameOperation
     */
    omit?: GameOperationOmit<ExtArgs> | null
    /**
     * Filter, which GameOperations to fetch.
     */
    where?: GameOperationWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of GameOperations to fetch.
     */
    orderBy?: GameOperationOrderByWithRelationInput | GameOperationOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing GameOperations.
     */
    cursor?: GameOperationWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` GameOperations from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` GameOperations.
     */
    skip?: number
    distinct?: GameOperationScalarFieldEnum | GameOperationScalarFieldEnum[]
  }

  /**
   * GameOperation create
   */
  export type GameOperationCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameOperation
     */
    select?: GameOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameOperation
     */
    omit?: GameOperationOmit<ExtArgs> | null
    /**
     * The data needed to create a GameOperation.
     */
    data: XOR<GameOperationCreateInput, GameOperationUncheckedCreateInput>
  }

  /**
   * GameOperation createMany
   */
  export type GameOperationCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many GameOperations.
     */
    data: GameOperationCreateManyInput | GameOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * GameOperation createManyAndReturn
   */
  export type GameOperationCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameOperation
     */
    select?: GameOperationSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the GameOperation
     */
    omit?: GameOperationOmit<ExtArgs> | null
    /**
     * The data used to create many GameOperations.
     */
    data: GameOperationCreateManyInput | GameOperationCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * GameOperation update
   */
  export type GameOperationUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameOperation
     */
    select?: GameOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameOperation
     */
    omit?: GameOperationOmit<ExtArgs> | null
    /**
     * The data needed to update a GameOperation.
     */
    data: XOR<GameOperationUpdateInput, GameOperationUncheckedUpdateInput>
    /**
     * Choose, which GameOperation to update.
     */
    where: GameOperationWhereUniqueInput
  }

  /**
   * GameOperation updateMany
   */
  export type GameOperationUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update GameOperations.
     */
    data: XOR<GameOperationUpdateManyMutationInput, GameOperationUncheckedUpdateManyInput>
    /**
     * Filter which GameOperations to update
     */
    where?: GameOperationWhereInput
    /**
     * Limit how many GameOperations to update.
     */
    limit?: number
  }

  /**
   * GameOperation updateManyAndReturn
   */
  export type GameOperationUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameOperation
     */
    select?: GameOperationSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the GameOperation
     */
    omit?: GameOperationOmit<ExtArgs> | null
    /**
     * The data used to update GameOperations.
     */
    data: XOR<GameOperationUpdateManyMutationInput, GameOperationUncheckedUpdateManyInput>
    /**
     * Filter which GameOperations to update
     */
    where?: GameOperationWhereInput
    /**
     * Limit how many GameOperations to update.
     */
    limit?: number
  }

  /**
   * GameOperation upsert
   */
  export type GameOperationUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameOperation
     */
    select?: GameOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameOperation
     */
    omit?: GameOperationOmit<ExtArgs> | null
    /**
     * The filter to search for the GameOperation to update in case it exists.
     */
    where: GameOperationWhereUniqueInput
    /**
     * In case the GameOperation found by the `where` argument doesn't exist, create a new GameOperation with this data.
     */
    create: XOR<GameOperationCreateInput, GameOperationUncheckedCreateInput>
    /**
     * In case the GameOperation was found with the provided `where` argument, update it with this data.
     */
    update: XOR<GameOperationUpdateInput, GameOperationUncheckedUpdateInput>
  }

  /**
   * GameOperation delete
   */
  export type GameOperationDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameOperation
     */
    select?: GameOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameOperation
     */
    omit?: GameOperationOmit<ExtArgs> | null
    /**
     * Filter which GameOperation to delete.
     */
    where: GameOperationWhereUniqueInput
  }

  /**
   * GameOperation deleteMany
   */
  export type GameOperationDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which GameOperations to delete
     */
    where?: GameOperationWhereInput
    /**
     * Limit how many GameOperations to delete.
     */
    limit?: number
  }

  /**
   * GameOperation without action
   */
  export type GameOperationDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the GameOperation
     */
    select?: GameOperationSelect<ExtArgs> | null
    /**
     * Omit specific fields from the GameOperation
     */
    omit?: GameOperationOmit<ExtArgs> | null
  }


  /**
   * Model PlayRunSession
   */

  export type AggregatePlayRunSession = {
    _count: PlayRunSessionCountAggregateOutputType | null
    _avg: PlayRunSessionAvgAggregateOutputType | null
    _sum: PlayRunSessionSumAggregateOutputType | null
    _min: PlayRunSessionMinAggregateOutputType | null
    _max: PlayRunSessionMaxAggregateOutputType | null
  }

  export type PlayRunSessionAvgAggregateOutputType = {
    score: number | null
    coins: number | null
    distance: number | null
    maxMultiplier: number | null
    durationMs: number | null
  }

  export type PlayRunSessionSumAggregateOutputType = {
    score: number | null
    coins: number | null
    distance: number | null
    maxMultiplier: number | null
    durationMs: number | null
  }

  export type PlayRunSessionMinAggregateOutputType = {
    id: string | null
    userId: string | null
    gameKey: string | null
    weekKey: string | null
    status: string | null
    score: number | null
    coins: number | null
    distance: number | null
    maxMultiplier: number | null
    durationMs: number | null
    idempotencyKey: string | null
    startedAt: Date | null
    finishedAt: Date | null
  }

  export type PlayRunSessionMaxAggregateOutputType = {
    id: string | null
    userId: string | null
    gameKey: string | null
    weekKey: string | null
    status: string | null
    score: number | null
    coins: number | null
    distance: number | null
    maxMultiplier: number | null
    durationMs: number | null
    idempotencyKey: string | null
    startedAt: Date | null
    finishedAt: Date | null
  }

  export type PlayRunSessionCountAggregateOutputType = {
    id: number
    userId: number
    gameKey: number
    weekKey: number
    status: number
    score: number
    coins: number
    distance: number
    maxMultiplier: number
    durationMs: number
    idempotencyKey: number
    startedAt: number
    finishedAt: number
    _all: number
  }


  export type PlayRunSessionAvgAggregateInputType = {
    score?: true
    coins?: true
    distance?: true
    maxMultiplier?: true
    durationMs?: true
  }

  export type PlayRunSessionSumAggregateInputType = {
    score?: true
    coins?: true
    distance?: true
    maxMultiplier?: true
    durationMs?: true
  }

  export type PlayRunSessionMinAggregateInputType = {
    id?: true
    userId?: true
    gameKey?: true
    weekKey?: true
    status?: true
    score?: true
    coins?: true
    distance?: true
    maxMultiplier?: true
    durationMs?: true
    idempotencyKey?: true
    startedAt?: true
    finishedAt?: true
  }

  export type PlayRunSessionMaxAggregateInputType = {
    id?: true
    userId?: true
    gameKey?: true
    weekKey?: true
    status?: true
    score?: true
    coins?: true
    distance?: true
    maxMultiplier?: true
    durationMs?: true
    idempotencyKey?: true
    startedAt?: true
    finishedAt?: true
  }

  export type PlayRunSessionCountAggregateInputType = {
    id?: true
    userId?: true
    gameKey?: true
    weekKey?: true
    status?: true
    score?: true
    coins?: true
    distance?: true
    maxMultiplier?: true
    durationMs?: true
    idempotencyKey?: true
    startedAt?: true
    finishedAt?: true
    _all?: true
  }

  export type PlayRunSessionAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PlayRunSession to aggregate.
     */
    where?: PlayRunSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayRunSessions to fetch.
     */
    orderBy?: PlayRunSessionOrderByWithRelationInput | PlayRunSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: PlayRunSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayRunSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayRunSessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned PlayRunSessions
    **/
    _count?: true | PlayRunSessionCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: PlayRunSessionAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: PlayRunSessionSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: PlayRunSessionMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: PlayRunSessionMaxAggregateInputType
  }

  export type GetPlayRunSessionAggregateType<T extends PlayRunSessionAggregateArgs> = {
        [P in keyof T & keyof AggregatePlayRunSession]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregatePlayRunSession[P]>
      : GetScalarType<T[P], AggregatePlayRunSession[P]>
  }




  export type PlayRunSessionGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PlayRunSessionWhereInput
    orderBy?: PlayRunSessionOrderByWithAggregationInput | PlayRunSessionOrderByWithAggregationInput[]
    by: PlayRunSessionScalarFieldEnum[] | PlayRunSessionScalarFieldEnum
    having?: PlayRunSessionScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: PlayRunSessionCountAggregateInputType | true
    _avg?: PlayRunSessionAvgAggregateInputType
    _sum?: PlayRunSessionSumAggregateInputType
    _min?: PlayRunSessionMinAggregateInputType
    _max?: PlayRunSessionMaxAggregateInputType
  }

  export type PlayRunSessionGroupByOutputType = {
    id: string
    userId: string
    gameKey: string
    weekKey: string
    status: string
    score: number
    coins: number
    distance: number
    maxMultiplier: number
    durationMs: number
    idempotencyKey: string | null
    startedAt: Date
    finishedAt: Date | null
    _count: PlayRunSessionCountAggregateOutputType | null
    _avg: PlayRunSessionAvgAggregateOutputType | null
    _sum: PlayRunSessionSumAggregateOutputType | null
    _min: PlayRunSessionMinAggregateOutputType | null
    _max: PlayRunSessionMaxAggregateOutputType | null
  }

  type GetPlayRunSessionGroupByPayload<T extends PlayRunSessionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<PlayRunSessionGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof PlayRunSessionGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], PlayRunSessionGroupByOutputType[P]>
            : GetScalarType<T[P], PlayRunSessionGroupByOutputType[P]>
        }
      >
    >


  export type PlayRunSessionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    gameKey?: boolean
    weekKey?: boolean
    status?: boolean
    score?: boolean
    coins?: boolean
    distance?: boolean
    maxMultiplier?: boolean
    durationMs?: boolean
    idempotencyKey?: boolean
    startedAt?: boolean
    finishedAt?: boolean
  }, ExtArgs["result"]["playRunSession"]>

  export type PlayRunSessionSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    gameKey?: boolean
    weekKey?: boolean
    status?: boolean
    score?: boolean
    coins?: boolean
    distance?: boolean
    maxMultiplier?: boolean
    durationMs?: boolean
    idempotencyKey?: boolean
    startedAt?: boolean
    finishedAt?: boolean
  }, ExtArgs["result"]["playRunSession"]>

  export type PlayRunSessionSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    userId?: boolean
    gameKey?: boolean
    weekKey?: boolean
    status?: boolean
    score?: boolean
    coins?: boolean
    distance?: boolean
    maxMultiplier?: boolean
    durationMs?: boolean
    idempotencyKey?: boolean
    startedAt?: boolean
    finishedAt?: boolean
  }, ExtArgs["result"]["playRunSession"]>

  export type PlayRunSessionSelectScalar = {
    id?: boolean
    userId?: boolean
    gameKey?: boolean
    weekKey?: boolean
    status?: boolean
    score?: boolean
    coins?: boolean
    distance?: boolean
    maxMultiplier?: boolean
    durationMs?: boolean
    idempotencyKey?: boolean
    startedAt?: boolean
    finishedAt?: boolean
  }

  export type PlayRunSessionOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "userId" | "gameKey" | "weekKey" | "status" | "score" | "coins" | "distance" | "maxMultiplier" | "durationMs" | "idempotencyKey" | "startedAt" | "finishedAt", ExtArgs["result"]["playRunSession"]>

  export type $PlayRunSessionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "PlayRunSession"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      userId: string
      gameKey: string
      weekKey: string
      status: string
      score: number
      coins: number
      distance: number
      maxMultiplier: number
      durationMs: number
      idempotencyKey: string | null
      startedAt: Date
      finishedAt: Date | null
    }, ExtArgs["result"]["playRunSession"]>
    composites: {}
  }

  type PlayRunSessionGetPayload<S extends boolean | null | undefined | PlayRunSessionDefaultArgs> = $Result.GetResult<Prisma.$PlayRunSessionPayload, S>

  type PlayRunSessionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<PlayRunSessionFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: PlayRunSessionCountAggregateInputType | true
    }

  export interface PlayRunSessionDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['PlayRunSession'], meta: { name: 'PlayRunSession' } }
    /**
     * Find zero or one PlayRunSession that matches the filter.
     * @param {PlayRunSessionFindUniqueArgs} args - Arguments to find a PlayRunSession
     * @example
     * // Get one PlayRunSession
     * const playRunSession = await prisma.playRunSession.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends PlayRunSessionFindUniqueArgs>(args: SelectSubset<T, PlayRunSessionFindUniqueArgs<ExtArgs>>): Prisma__PlayRunSessionClient<$Result.GetResult<Prisma.$PlayRunSessionPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one PlayRunSession that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {PlayRunSessionFindUniqueOrThrowArgs} args - Arguments to find a PlayRunSession
     * @example
     * // Get one PlayRunSession
     * const playRunSession = await prisma.playRunSession.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends PlayRunSessionFindUniqueOrThrowArgs>(args: SelectSubset<T, PlayRunSessionFindUniqueOrThrowArgs<ExtArgs>>): Prisma__PlayRunSessionClient<$Result.GetResult<Prisma.$PlayRunSessionPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PlayRunSession that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayRunSessionFindFirstArgs} args - Arguments to find a PlayRunSession
     * @example
     * // Get one PlayRunSession
     * const playRunSession = await prisma.playRunSession.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends PlayRunSessionFindFirstArgs>(args?: SelectSubset<T, PlayRunSessionFindFirstArgs<ExtArgs>>): Prisma__PlayRunSessionClient<$Result.GetResult<Prisma.$PlayRunSessionPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PlayRunSession that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayRunSessionFindFirstOrThrowArgs} args - Arguments to find a PlayRunSession
     * @example
     * // Get one PlayRunSession
     * const playRunSession = await prisma.playRunSession.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends PlayRunSessionFindFirstOrThrowArgs>(args?: SelectSubset<T, PlayRunSessionFindFirstOrThrowArgs<ExtArgs>>): Prisma__PlayRunSessionClient<$Result.GetResult<Prisma.$PlayRunSessionPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more PlayRunSessions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayRunSessionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all PlayRunSessions
     * const playRunSessions = await prisma.playRunSession.findMany()
     * 
     * // Get first 10 PlayRunSessions
     * const playRunSessions = await prisma.playRunSession.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const playRunSessionWithIdOnly = await prisma.playRunSession.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends PlayRunSessionFindManyArgs>(args?: SelectSubset<T, PlayRunSessionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayRunSessionPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a PlayRunSession.
     * @param {PlayRunSessionCreateArgs} args - Arguments to create a PlayRunSession.
     * @example
     * // Create one PlayRunSession
     * const PlayRunSession = await prisma.playRunSession.create({
     *   data: {
     *     // ... data to create a PlayRunSession
     *   }
     * })
     * 
     */
    create<T extends PlayRunSessionCreateArgs>(args: SelectSubset<T, PlayRunSessionCreateArgs<ExtArgs>>): Prisma__PlayRunSessionClient<$Result.GetResult<Prisma.$PlayRunSessionPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many PlayRunSessions.
     * @param {PlayRunSessionCreateManyArgs} args - Arguments to create many PlayRunSessions.
     * @example
     * // Create many PlayRunSessions
     * const playRunSession = await prisma.playRunSession.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends PlayRunSessionCreateManyArgs>(args?: SelectSubset<T, PlayRunSessionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many PlayRunSessions and returns the data saved in the database.
     * @param {PlayRunSessionCreateManyAndReturnArgs} args - Arguments to create many PlayRunSessions.
     * @example
     * // Create many PlayRunSessions
     * const playRunSession = await prisma.playRunSession.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many PlayRunSessions and only return the `id`
     * const playRunSessionWithIdOnly = await prisma.playRunSession.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends PlayRunSessionCreateManyAndReturnArgs>(args?: SelectSubset<T, PlayRunSessionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayRunSessionPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a PlayRunSession.
     * @param {PlayRunSessionDeleteArgs} args - Arguments to delete one PlayRunSession.
     * @example
     * // Delete one PlayRunSession
     * const PlayRunSession = await prisma.playRunSession.delete({
     *   where: {
     *     // ... filter to delete one PlayRunSession
     *   }
     * })
     * 
     */
    delete<T extends PlayRunSessionDeleteArgs>(args: SelectSubset<T, PlayRunSessionDeleteArgs<ExtArgs>>): Prisma__PlayRunSessionClient<$Result.GetResult<Prisma.$PlayRunSessionPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one PlayRunSession.
     * @param {PlayRunSessionUpdateArgs} args - Arguments to update one PlayRunSession.
     * @example
     * // Update one PlayRunSession
     * const playRunSession = await prisma.playRunSession.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends PlayRunSessionUpdateArgs>(args: SelectSubset<T, PlayRunSessionUpdateArgs<ExtArgs>>): Prisma__PlayRunSessionClient<$Result.GetResult<Prisma.$PlayRunSessionPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more PlayRunSessions.
     * @param {PlayRunSessionDeleteManyArgs} args - Arguments to filter PlayRunSessions to delete.
     * @example
     * // Delete a few PlayRunSessions
     * const { count } = await prisma.playRunSession.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends PlayRunSessionDeleteManyArgs>(args?: SelectSubset<T, PlayRunSessionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PlayRunSessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayRunSessionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many PlayRunSessions
     * const playRunSession = await prisma.playRunSession.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends PlayRunSessionUpdateManyArgs>(args: SelectSubset<T, PlayRunSessionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PlayRunSessions and returns the data updated in the database.
     * @param {PlayRunSessionUpdateManyAndReturnArgs} args - Arguments to update many PlayRunSessions.
     * @example
     * // Update many PlayRunSessions
     * const playRunSession = await prisma.playRunSession.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more PlayRunSessions and only return the `id`
     * const playRunSessionWithIdOnly = await prisma.playRunSession.updateManyAndReturn({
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
    updateManyAndReturn<T extends PlayRunSessionUpdateManyAndReturnArgs>(args: SelectSubset<T, PlayRunSessionUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayRunSessionPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one PlayRunSession.
     * @param {PlayRunSessionUpsertArgs} args - Arguments to update or create a PlayRunSession.
     * @example
     * // Update or create a PlayRunSession
     * const playRunSession = await prisma.playRunSession.upsert({
     *   create: {
     *     // ... data to create a PlayRunSession
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the PlayRunSession we want to update
     *   }
     * })
     */
    upsert<T extends PlayRunSessionUpsertArgs>(args: SelectSubset<T, PlayRunSessionUpsertArgs<ExtArgs>>): Prisma__PlayRunSessionClient<$Result.GetResult<Prisma.$PlayRunSessionPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of PlayRunSessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayRunSessionCountArgs} args - Arguments to filter PlayRunSessions to count.
     * @example
     * // Count the number of PlayRunSessions
     * const count = await prisma.playRunSession.count({
     *   where: {
     *     // ... the filter for the PlayRunSessions we want to count
     *   }
     * })
    **/
    count<T extends PlayRunSessionCountArgs>(
      args?: Subset<T, PlayRunSessionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], PlayRunSessionCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a PlayRunSession.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayRunSessionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends PlayRunSessionAggregateArgs>(args: Subset<T, PlayRunSessionAggregateArgs>): Prisma.PrismaPromise<GetPlayRunSessionAggregateType<T>>

    /**
     * Group by PlayRunSession.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayRunSessionGroupByArgs} args - Group by arguments.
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
      T extends PlayRunSessionGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: PlayRunSessionGroupByArgs['orderBy'] }
        : { orderBy?: PlayRunSessionGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, PlayRunSessionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetPlayRunSessionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the PlayRunSession model
   */
  readonly fields: PlayRunSessionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for PlayRunSession.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__PlayRunSessionClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the PlayRunSession model
   */
  interface PlayRunSessionFieldRefs {
    readonly id: FieldRef<"PlayRunSession", 'String'>
    readonly userId: FieldRef<"PlayRunSession", 'String'>
    readonly gameKey: FieldRef<"PlayRunSession", 'String'>
    readonly weekKey: FieldRef<"PlayRunSession", 'String'>
    readonly status: FieldRef<"PlayRunSession", 'String'>
    readonly score: FieldRef<"PlayRunSession", 'Int'>
    readonly coins: FieldRef<"PlayRunSession", 'Int'>
    readonly distance: FieldRef<"PlayRunSession", 'Int'>
    readonly maxMultiplier: FieldRef<"PlayRunSession", 'Int'>
    readonly durationMs: FieldRef<"PlayRunSession", 'Int'>
    readonly idempotencyKey: FieldRef<"PlayRunSession", 'String'>
    readonly startedAt: FieldRef<"PlayRunSession", 'DateTime'>
    readonly finishedAt: FieldRef<"PlayRunSession", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * PlayRunSession findUnique
   */
  export type PlayRunSessionFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRunSession
     */
    select?: PlayRunSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRunSession
     */
    omit?: PlayRunSessionOmit<ExtArgs> | null
    /**
     * Filter, which PlayRunSession to fetch.
     */
    where: PlayRunSessionWhereUniqueInput
  }

  /**
   * PlayRunSession findUniqueOrThrow
   */
  export type PlayRunSessionFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRunSession
     */
    select?: PlayRunSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRunSession
     */
    omit?: PlayRunSessionOmit<ExtArgs> | null
    /**
     * Filter, which PlayRunSession to fetch.
     */
    where: PlayRunSessionWhereUniqueInput
  }

  /**
   * PlayRunSession findFirst
   */
  export type PlayRunSessionFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRunSession
     */
    select?: PlayRunSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRunSession
     */
    omit?: PlayRunSessionOmit<ExtArgs> | null
    /**
     * Filter, which PlayRunSession to fetch.
     */
    where?: PlayRunSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayRunSessions to fetch.
     */
    orderBy?: PlayRunSessionOrderByWithRelationInput | PlayRunSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PlayRunSessions.
     */
    cursor?: PlayRunSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayRunSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayRunSessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PlayRunSessions.
     */
    distinct?: PlayRunSessionScalarFieldEnum | PlayRunSessionScalarFieldEnum[]
  }

  /**
   * PlayRunSession findFirstOrThrow
   */
  export type PlayRunSessionFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRunSession
     */
    select?: PlayRunSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRunSession
     */
    omit?: PlayRunSessionOmit<ExtArgs> | null
    /**
     * Filter, which PlayRunSession to fetch.
     */
    where?: PlayRunSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayRunSessions to fetch.
     */
    orderBy?: PlayRunSessionOrderByWithRelationInput | PlayRunSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PlayRunSessions.
     */
    cursor?: PlayRunSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayRunSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayRunSessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PlayRunSessions.
     */
    distinct?: PlayRunSessionScalarFieldEnum | PlayRunSessionScalarFieldEnum[]
  }

  /**
   * PlayRunSession findMany
   */
  export type PlayRunSessionFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRunSession
     */
    select?: PlayRunSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRunSession
     */
    omit?: PlayRunSessionOmit<ExtArgs> | null
    /**
     * Filter, which PlayRunSessions to fetch.
     */
    where?: PlayRunSessionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayRunSessions to fetch.
     */
    orderBy?: PlayRunSessionOrderByWithRelationInput | PlayRunSessionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing PlayRunSessions.
     */
    cursor?: PlayRunSessionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayRunSessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayRunSessions.
     */
    skip?: number
    distinct?: PlayRunSessionScalarFieldEnum | PlayRunSessionScalarFieldEnum[]
  }

  /**
   * PlayRunSession create
   */
  export type PlayRunSessionCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRunSession
     */
    select?: PlayRunSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRunSession
     */
    omit?: PlayRunSessionOmit<ExtArgs> | null
    /**
     * The data needed to create a PlayRunSession.
     */
    data: XOR<PlayRunSessionCreateInput, PlayRunSessionUncheckedCreateInput>
  }

  /**
   * PlayRunSession createMany
   */
  export type PlayRunSessionCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many PlayRunSessions.
     */
    data: PlayRunSessionCreateManyInput | PlayRunSessionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * PlayRunSession createManyAndReturn
   */
  export type PlayRunSessionCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRunSession
     */
    select?: PlayRunSessionSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRunSession
     */
    omit?: PlayRunSessionOmit<ExtArgs> | null
    /**
     * The data used to create many PlayRunSessions.
     */
    data: PlayRunSessionCreateManyInput | PlayRunSessionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * PlayRunSession update
   */
  export type PlayRunSessionUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRunSession
     */
    select?: PlayRunSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRunSession
     */
    omit?: PlayRunSessionOmit<ExtArgs> | null
    /**
     * The data needed to update a PlayRunSession.
     */
    data: XOR<PlayRunSessionUpdateInput, PlayRunSessionUncheckedUpdateInput>
    /**
     * Choose, which PlayRunSession to update.
     */
    where: PlayRunSessionWhereUniqueInput
  }

  /**
   * PlayRunSession updateMany
   */
  export type PlayRunSessionUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update PlayRunSessions.
     */
    data: XOR<PlayRunSessionUpdateManyMutationInput, PlayRunSessionUncheckedUpdateManyInput>
    /**
     * Filter which PlayRunSessions to update
     */
    where?: PlayRunSessionWhereInput
    /**
     * Limit how many PlayRunSessions to update.
     */
    limit?: number
  }

  /**
   * PlayRunSession updateManyAndReturn
   */
  export type PlayRunSessionUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRunSession
     */
    select?: PlayRunSessionSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRunSession
     */
    omit?: PlayRunSessionOmit<ExtArgs> | null
    /**
     * The data used to update PlayRunSessions.
     */
    data: XOR<PlayRunSessionUpdateManyMutationInput, PlayRunSessionUncheckedUpdateManyInput>
    /**
     * Filter which PlayRunSessions to update
     */
    where?: PlayRunSessionWhereInput
    /**
     * Limit how many PlayRunSessions to update.
     */
    limit?: number
  }

  /**
   * PlayRunSession upsert
   */
  export type PlayRunSessionUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRunSession
     */
    select?: PlayRunSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRunSession
     */
    omit?: PlayRunSessionOmit<ExtArgs> | null
    /**
     * The filter to search for the PlayRunSession to update in case it exists.
     */
    where: PlayRunSessionWhereUniqueInput
    /**
     * In case the PlayRunSession found by the `where` argument doesn't exist, create a new PlayRunSession with this data.
     */
    create: XOR<PlayRunSessionCreateInput, PlayRunSessionUncheckedCreateInput>
    /**
     * In case the PlayRunSession was found with the provided `where` argument, update it with this data.
     */
    update: XOR<PlayRunSessionUpdateInput, PlayRunSessionUncheckedUpdateInput>
  }

  /**
   * PlayRunSession delete
   */
  export type PlayRunSessionDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRunSession
     */
    select?: PlayRunSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRunSession
     */
    omit?: PlayRunSessionOmit<ExtArgs> | null
    /**
     * Filter which PlayRunSession to delete.
     */
    where: PlayRunSessionWhereUniqueInput
  }

  /**
   * PlayRunSession deleteMany
   */
  export type PlayRunSessionDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PlayRunSessions to delete
     */
    where?: PlayRunSessionWhereInput
    /**
     * Limit how many PlayRunSessions to delete.
     */
    limit?: number
  }

  /**
   * PlayRunSession without action
   */
  export type PlayRunSessionDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRunSession
     */
    select?: PlayRunSessionSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRunSession
     */
    omit?: PlayRunSessionOmit<ExtArgs> | null
  }


  /**
   * Model PlayWeeklyStanding
   */

  export type AggregatePlayWeeklyStanding = {
    _count: PlayWeeklyStandingCountAggregateOutputType | null
    _avg: PlayWeeklyStandingAvgAggregateOutputType | null
    _sum: PlayWeeklyStandingSumAggregateOutputType | null
    _min: PlayWeeklyStandingMinAggregateOutputType | null
    _max: PlayWeeklyStandingMaxAggregateOutputType | null
  }

  export type PlayWeeklyStandingAvgAggregateOutputType = {
    bestScore: number | null
    totalScore: number | null
    totalCoins: number | null
    runsCount: number | null
  }

  export type PlayWeeklyStandingSumAggregateOutputType = {
    bestScore: number | null
    totalScore: number | null
    totalCoins: number | null
    runsCount: number | null
  }

  export type PlayWeeklyStandingMinAggregateOutputType = {
    weekKey: string | null
    gameKey: string | null
    userId: string | null
    bestScore: number | null
    totalScore: number | null
    totalCoins: number | null
    runsCount: number | null
    username: string | null
    displayName: string | null
    avatarUrl: string | null
    updatedAt: Date | null
  }

  export type PlayWeeklyStandingMaxAggregateOutputType = {
    weekKey: string | null
    gameKey: string | null
    userId: string | null
    bestScore: number | null
    totalScore: number | null
    totalCoins: number | null
    runsCount: number | null
    username: string | null
    displayName: string | null
    avatarUrl: string | null
    updatedAt: Date | null
  }

  export type PlayWeeklyStandingCountAggregateOutputType = {
    weekKey: number
    gameKey: number
    userId: number
    bestScore: number
    totalScore: number
    totalCoins: number
    runsCount: number
    username: number
    displayName: number
    avatarUrl: number
    updatedAt: number
    _all: number
  }


  export type PlayWeeklyStandingAvgAggregateInputType = {
    bestScore?: true
    totalScore?: true
    totalCoins?: true
    runsCount?: true
  }

  export type PlayWeeklyStandingSumAggregateInputType = {
    bestScore?: true
    totalScore?: true
    totalCoins?: true
    runsCount?: true
  }

  export type PlayWeeklyStandingMinAggregateInputType = {
    weekKey?: true
    gameKey?: true
    userId?: true
    bestScore?: true
    totalScore?: true
    totalCoins?: true
    runsCount?: true
    username?: true
    displayName?: true
    avatarUrl?: true
    updatedAt?: true
  }

  export type PlayWeeklyStandingMaxAggregateInputType = {
    weekKey?: true
    gameKey?: true
    userId?: true
    bestScore?: true
    totalScore?: true
    totalCoins?: true
    runsCount?: true
    username?: true
    displayName?: true
    avatarUrl?: true
    updatedAt?: true
  }

  export type PlayWeeklyStandingCountAggregateInputType = {
    weekKey?: true
    gameKey?: true
    userId?: true
    bestScore?: true
    totalScore?: true
    totalCoins?: true
    runsCount?: true
    username?: true
    displayName?: true
    avatarUrl?: true
    updatedAt?: true
    _all?: true
  }

  export type PlayWeeklyStandingAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PlayWeeklyStanding to aggregate.
     */
    where?: PlayWeeklyStandingWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayWeeklyStandings to fetch.
     */
    orderBy?: PlayWeeklyStandingOrderByWithRelationInput | PlayWeeklyStandingOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: PlayWeeklyStandingWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayWeeklyStandings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayWeeklyStandings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned PlayWeeklyStandings
    **/
    _count?: true | PlayWeeklyStandingCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: PlayWeeklyStandingAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: PlayWeeklyStandingSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: PlayWeeklyStandingMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: PlayWeeklyStandingMaxAggregateInputType
  }

  export type GetPlayWeeklyStandingAggregateType<T extends PlayWeeklyStandingAggregateArgs> = {
        [P in keyof T & keyof AggregatePlayWeeklyStanding]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregatePlayWeeklyStanding[P]>
      : GetScalarType<T[P], AggregatePlayWeeklyStanding[P]>
  }




  export type PlayWeeklyStandingGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PlayWeeklyStandingWhereInput
    orderBy?: PlayWeeklyStandingOrderByWithAggregationInput | PlayWeeklyStandingOrderByWithAggregationInput[]
    by: PlayWeeklyStandingScalarFieldEnum[] | PlayWeeklyStandingScalarFieldEnum
    having?: PlayWeeklyStandingScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: PlayWeeklyStandingCountAggregateInputType | true
    _avg?: PlayWeeklyStandingAvgAggregateInputType
    _sum?: PlayWeeklyStandingSumAggregateInputType
    _min?: PlayWeeklyStandingMinAggregateInputType
    _max?: PlayWeeklyStandingMaxAggregateInputType
  }

  export type PlayWeeklyStandingGroupByOutputType = {
    weekKey: string
    gameKey: string
    userId: string
    bestScore: number
    totalScore: number
    totalCoins: number
    runsCount: number
    username: string | null
    displayName: string | null
    avatarUrl: string | null
    updatedAt: Date
    _count: PlayWeeklyStandingCountAggregateOutputType | null
    _avg: PlayWeeklyStandingAvgAggregateOutputType | null
    _sum: PlayWeeklyStandingSumAggregateOutputType | null
    _min: PlayWeeklyStandingMinAggregateOutputType | null
    _max: PlayWeeklyStandingMaxAggregateOutputType | null
  }

  type GetPlayWeeklyStandingGroupByPayload<T extends PlayWeeklyStandingGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<PlayWeeklyStandingGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof PlayWeeklyStandingGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], PlayWeeklyStandingGroupByOutputType[P]>
            : GetScalarType<T[P], PlayWeeklyStandingGroupByOutputType[P]>
        }
      >
    >


  export type PlayWeeklyStandingSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    weekKey?: boolean
    gameKey?: boolean
    userId?: boolean
    bestScore?: boolean
    totalScore?: boolean
    totalCoins?: boolean
    runsCount?: boolean
    username?: boolean
    displayName?: boolean
    avatarUrl?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["playWeeklyStanding"]>

  export type PlayWeeklyStandingSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    weekKey?: boolean
    gameKey?: boolean
    userId?: boolean
    bestScore?: boolean
    totalScore?: boolean
    totalCoins?: boolean
    runsCount?: boolean
    username?: boolean
    displayName?: boolean
    avatarUrl?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["playWeeklyStanding"]>

  export type PlayWeeklyStandingSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    weekKey?: boolean
    gameKey?: boolean
    userId?: boolean
    bestScore?: boolean
    totalScore?: boolean
    totalCoins?: boolean
    runsCount?: boolean
    username?: boolean
    displayName?: boolean
    avatarUrl?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["playWeeklyStanding"]>

  export type PlayWeeklyStandingSelectScalar = {
    weekKey?: boolean
    gameKey?: boolean
    userId?: boolean
    bestScore?: boolean
    totalScore?: boolean
    totalCoins?: boolean
    runsCount?: boolean
    username?: boolean
    displayName?: boolean
    avatarUrl?: boolean
    updatedAt?: boolean
  }

  export type PlayWeeklyStandingOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"weekKey" | "gameKey" | "userId" | "bestScore" | "totalScore" | "totalCoins" | "runsCount" | "username" | "displayName" | "avatarUrl" | "updatedAt", ExtArgs["result"]["playWeeklyStanding"]>

  export type $PlayWeeklyStandingPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "PlayWeeklyStanding"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      weekKey: string
      gameKey: string
      userId: string
      bestScore: number
      totalScore: number
      totalCoins: number
      runsCount: number
      username: string | null
      displayName: string | null
      avatarUrl: string | null
      updatedAt: Date
    }, ExtArgs["result"]["playWeeklyStanding"]>
    composites: {}
  }

  type PlayWeeklyStandingGetPayload<S extends boolean | null | undefined | PlayWeeklyStandingDefaultArgs> = $Result.GetResult<Prisma.$PlayWeeklyStandingPayload, S>

  type PlayWeeklyStandingCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<PlayWeeklyStandingFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: PlayWeeklyStandingCountAggregateInputType | true
    }

  export interface PlayWeeklyStandingDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['PlayWeeklyStanding'], meta: { name: 'PlayWeeklyStanding' } }
    /**
     * Find zero or one PlayWeeklyStanding that matches the filter.
     * @param {PlayWeeklyStandingFindUniqueArgs} args - Arguments to find a PlayWeeklyStanding
     * @example
     * // Get one PlayWeeklyStanding
     * const playWeeklyStanding = await prisma.playWeeklyStanding.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends PlayWeeklyStandingFindUniqueArgs>(args: SelectSubset<T, PlayWeeklyStandingFindUniqueArgs<ExtArgs>>): Prisma__PlayWeeklyStandingClient<$Result.GetResult<Prisma.$PlayWeeklyStandingPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one PlayWeeklyStanding that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {PlayWeeklyStandingFindUniqueOrThrowArgs} args - Arguments to find a PlayWeeklyStanding
     * @example
     * // Get one PlayWeeklyStanding
     * const playWeeklyStanding = await prisma.playWeeklyStanding.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends PlayWeeklyStandingFindUniqueOrThrowArgs>(args: SelectSubset<T, PlayWeeklyStandingFindUniqueOrThrowArgs<ExtArgs>>): Prisma__PlayWeeklyStandingClient<$Result.GetResult<Prisma.$PlayWeeklyStandingPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PlayWeeklyStanding that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayWeeklyStandingFindFirstArgs} args - Arguments to find a PlayWeeklyStanding
     * @example
     * // Get one PlayWeeklyStanding
     * const playWeeklyStanding = await prisma.playWeeklyStanding.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends PlayWeeklyStandingFindFirstArgs>(args?: SelectSubset<T, PlayWeeklyStandingFindFirstArgs<ExtArgs>>): Prisma__PlayWeeklyStandingClient<$Result.GetResult<Prisma.$PlayWeeklyStandingPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PlayWeeklyStanding that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayWeeklyStandingFindFirstOrThrowArgs} args - Arguments to find a PlayWeeklyStanding
     * @example
     * // Get one PlayWeeklyStanding
     * const playWeeklyStanding = await prisma.playWeeklyStanding.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends PlayWeeklyStandingFindFirstOrThrowArgs>(args?: SelectSubset<T, PlayWeeklyStandingFindFirstOrThrowArgs<ExtArgs>>): Prisma__PlayWeeklyStandingClient<$Result.GetResult<Prisma.$PlayWeeklyStandingPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more PlayWeeklyStandings that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayWeeklyStandingFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all PlayWeeklyStandings
     * const playWeeklyStandings = await prisma.playWeeklyStanding.findMany()
     * 
     * // Get first 10 PlayWeeklyStandings
     * const playWeeklyStandings = await prisma.playWeeklyStanding.findMany({ take: 10 })
     * 
     * // Only select the `weekKey`
     * const playWeeklyStandingWithWeekKeyOnly = await prisma.playWeeklyStanding.findMany({ select: { weekKey: true } })
     * 
     */
    findMany<T extends PlayWeeklyStandingFindManyArgs>(args?: SelectSubset<T, PlayWeeklyStandingFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayWeeklyStandingPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a PlayWeeklyStanding.
     * @param {PlayWeeklyStandingCreateArgs} args - Arguments to create a PlayWeeklyStanding.
     * @example
     * // Create one PlayWeeklyStanding
     * const PlayWeeklyStanding = await prisma.playWeeklyStanding.create({
     *   data: {
     *     // ... data to create a PlayWeeklyStanding
     *   }
     * })
     * 
     */
    create<T extends PlayWeeklyStandingCreateArgs>(args: SelectSubset<T, PlayWeeklyStandingCreateArgs<ExtArgs>>): Prisma__PlayWeeklyStandingClient<$Result.GetResult<Prisma.$PlayWeeklyStandingPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many PlayWeeklyStandings.
     * @param {PlayWeeklyStandingCreateManyArgs} args - Arguments to create many PlayWeeklyStandings.
     * @example
     * // Create many PlayWeeklyStandings
     * const playWeeklyStanding = await prisma.playWeeklyStanding.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends PlayWeeklyStandingCreateManyArgs>(args?: SelectSubset<T, PlayWeeklyStandingCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many PlayWeeklyStandings and returns the data saved in the database.
     * @param {PlayWeeklyStandingCreateManyAndReturnArgs} args - Arguments to create many PlayWeeklyStandings.
     * @example
     * // Create many PlayWeeklyStandings
     * const playWeeklyStanding = await prisma.playWeeklyStanding.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many PlayWeeklyStandings and only return the `weekKey`
     * const playWeeklyStandingWithWeekKeyOnly = await prisma.playWeeklyStanding.createManyAndReturn({
     *   select: { weekKey: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends PlayWeeklyStandingCreateManyAndReturnArgs>(args?: SelectSubset<T, PlayWeeklyStandingCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayWeeklyStandingPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a PlayWeeklyStanding.
     * @param {PlayWeeklyStandingDeleteArgs} args - Arguments to delete one PlayWeeklyStanding.
     * @example
     * // Delete one PlayWeeklyStanding
     * const PlayWeeklyStanding = await prisma.playWeeklyStanding.delete({
     *   where: {
     *     // ... filter to delete one PlayWeeklyStanding
     *   }
     * })
     * 
     */
    delete<T extends PlayWeeklyStandingDeleteArgs>(args: SelectSubset<T, PlayWeeklyStandingDeleteArgs<ExtArgs>>): Prisma__PlayWeeklyStandingClient<$Result.GetResult<Prisma.$PlayWeeklyStandingPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one PlayWeeklyStanding.
     * @param {PlayWeeklyStandingUpdateArgs} args - Arguments to update one PlayWeeklyStanding.
     * @example
     * // Update one PlayWeeklyStanding
     * const playWeeklyStanding = await prisma.playWeeklyStanding.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends PlayWeeklyStandingUpdateArgs>(args: SelectSubset<T, PlayWeeklyStandingUpdateArgs<ExtArgs>>): Prisma__PlayWeeklyStandingClient<$Result.GetResult<Prisma.$PlayWeeklyStandingPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more PlayWeeklyStandings.
     * @param {PlayWeeklyStandingDeleteManyArgs} args - Arguments to filter PlayWeeklyStandings to delete.
     * @example
     * // Delete a few PlayWeeklyStandings
     * const { count } = await prisma.playWeeklyStanding.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends PlayWeeklyStandingDeleteManyArgs>(args?: SelectSubset<T, PlayWeeklyStandingDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PlayWeeklyStandings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayWeeklyStandingUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many PlayWeeklyStandings
     * const playWeeklyStanding = await prisma.playWeeklyStanding.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends PlayWeeklyStandingUpdateManyArgs>(args: SelectSubset<T, PlayWeeklyStandingUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PlayWeeklyStandings and returns the data updated in the database.
     * @param {PlayWeeklyStandingUpdateManyAndReturnArgs} args - Arguments to update many PlayWeeklyStandings.
     * @example
     * // Update many PlayWeeklyStandings
     * const playWeeklyStanding = await prisma.playWeeklyStanding.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more PlayWeeklyStandings and only return the `weekKey`
     * const playWeeklyStandingWithWeekKeyOnly = await prisma.playWeeklyStanding.updateManyAndReturn({
     *   select: { weekKey: true },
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
    updateManyAndReturn<T extends PlayWeeklyStandingUpdateManyAndReturnArgs>(args: SelectSubset<T, PlayWeeklyStandingUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayWeeklyStandingPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one PlayWeeklyStanding.
     * @param {PlayWeeklyStandingUpsertArgs} args - Arguments to update or create a PlayWeeklyStanding.
     * @example
     * // Update or create a PlayWeeklyStanding
     * const playWeeklyStanding = await prisma.playWeeklyStanding.upsert({
     *   create: {
     *     // ... data to create a PlayWeeklyStanding
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the PlayWeeklyStanding we want to update
     *   }
     * })
     */
    upsert<T extends PlayWeeklyStandingUpsertArgs>(args: SelectSubset<T, PlayWeeklyStandingUpsertArgs<ExtArgs>>): Prisma__PlayWeeklyStandingClient<$Result.GetResult<Prisma.$PlayWeeklyStandingPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of PlayWeeklyStandings.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayWeeklyStandingCountArgs} args - Arguments to filter PlayWeeklyStandings to count.
     * @example
     * // Count the number of PlayWeeklyStandings
     * const count = await prisma.playWeeklyStanding.count({
     *   where: {
     *     // ... the filter for the PlayWeeklyStandings we want to count
     *   }
     * })
    **/
    count<T extends PlayWeeklyStandingCountArgs>(
      args?: Subset<T, PlayWeeklyStandingCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], PlayWeeklyStandingCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a PlayWeeklyStanding.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayWeeklyStandingAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends PlayWeeklyStandingAggregateArgs>(args: Subset<T, PlayWeeklyStandingAggregateArgs>): Prisma.PrismaPromise<GetPlayWeeklyStandingAggregateType<T>>

    /**
     * Group by PlayWeeklyStanding.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayWeeklyStandingGroupByArgs} args - Group by arguments.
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
      T extends PlayWeeklyStandingGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: PlayWeeklyStandingGroupByArgs['orderBy'] }
        : { orderBy?: PlayWeeklyStandingGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, PlayWeeklyStandingGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetPlayWeeklyStandingGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the PlayWeeklyStanding model
   */
  readonly fields: PlayWeeklyStandingFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for PlayWeeklyStanding.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__PlayWeeklyStandingClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
   * Fields of the PlayWeeklyStanding model
   */
  interface PlayWeeklyStandingFieldRefs {
    readonly weekKey: FieldRef<"PlayWeeklyStanding", 'String'>
    readonly gameKey: FieldRef<"PlayWeeklyStanding", 'String'>
    readonly userId: FieldRef<"PlayWeeklyStanding", 'String'>
    readonly bestScore: FieldRef<"PlayWeeklyStanding", 'Int'>
    readonly totalScore: FieldRef<"PlayWeeklyStanding", 'Int'>
    readonly totalCoins: FieldRef<"PlayWeeklyStanding", 'Int'>
    readonly runsCount: FieldRef<"PlayWeeklyStanding", 'Int'>
    readonly username: FieldRef<"PlayWeeklyStanding", 'String'>
    readonly displayName: FieldRef<"PlayWeeklyStanding", 'String'>
    readonly avatarUrl: FieldRef<"PlayWeeklyStanding", 'String'>
    readonly updatedAt: FieldRef<"PlayWeeklyStanding", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * PlayWeeklyStanding findUnique
   */
  export type PlayWeeklyStandingFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayWeeklyStanding
     */
    select?: PlayWeeklyStandingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayWeeklyStanding
     */
    omit?: PlayWeeklyStandingOmit<ExtArgs> | null
    /**
     * Filter, which PlayWeeklyStanding to fetch.
     */
    where: PlayWeeklyStandingWhereUniqueInput
  }

  /**
   * PlayWeeklyStanding findUniqueOrThrow
   */
  export type PlayWeeklyStandingFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayWeeklyStanding
     */
    select?: PlayWeeklyStandingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayWeeklyStanding
     */
    omit?: PlayWeeklyStandingOmit<ExtArgs> | null
    /**
     * Filter, which PlayWeeklyStanding to fetch.
     */
    where: PlayWeeklyStandingWhereUniqueInput
  }

  /**
   * PlayWeeklyStanding findFirst
   */
  export type PlayWeeklyStandingFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayWeeklyStanding
     */
    select?: PlayWeeklyStandingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayWeeklyStanding
     */
    omit?: PlayWeeklyStandingOmit<ExtArgs> | null
    /**
     * Filter, which PlayWeeklyStanding to fetch.
     */
    where?: PlayWeeklyStandingWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayWeeklyStandings to fetch.
     */
    orderBy?: PlayWeeklyStandingOrderByWithRelationInput | PlayWeeklyStandingOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PlayWeeklyStandings.
     */
    cursor?: PlayWeeklyStandingWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayWeeklyStandings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayWeeklyStandings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PlayWeeklyStandings.
     */
    distinct?: PlayWeeklyStandingScalarFieldEnum | PlayWeeklyStandingScalarFieldEnum[]
  }

  /**
   * PlayWeeklyStanding findFirstOrThrow
   */
  export type PlayWeeklyStandingFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayWeeklyStanding
     */
    select?: PlayWeeklyStandingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayWeeklyStanding
     */
    omit?: PlayWeeklyStandingOmit<ExtArgs> | null
    /**
     * Filter, which PlayWeeklyStanding to fetch.
     */
    where?: PlayWeeklyStandingWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayWeeklyStandings to fetch.
     */
    orderBy?: PlayWeeklyStandingOrderByWithRelationInput | PlayWeeklyStandingOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PlayWeeklyStandings.
     */
    cursor?: PlayWeeklyStandingWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayWeeklyStandings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayWeeklyStandings.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PlayWeeklyStandings.
     */
    distinct?: PlayWeeklyStandingScalarFieldEnum | PlayWeeklyStandingScalarFieldEnum[]
  }

  /**
   * PlayWeeklyStanding findMany
   */
  export type PlayWeeklyStandingFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayWeeklyStanding
     */
    select?: PlayWeeklyStandingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayWeeklyStanding
     */
    omit?: PlayWeeklyStandingOmit<ExtArgs> | null
    /**
     * Filter, which PlayWeeklyStandings to fetch.
     */
    where?: PlayWeeklyStandingWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayWeeklyStandings to fetch.
     */
    orderBy?: PlayWeeklyStandingOrderByWithRelationInput | PlayWeeklyStandingOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing PlayWeeklyStandings.
     */
    cursor?: PlayWeeklyStandingWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayWeeklyStandings from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayWeeklyStandings.
     */
    skip?: number
    distinct?: PlayWeeklyStandingScalarFieldEnum | PlayWeeklyStandingScalarFieldEnum[]
  }

  /**
   * PlayWeeklyStanding create
   */
  export type PlayWeeklyStandingCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayWeeklyStanding
     */
    select?: PlayWeeklyStandingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayWeeklyStanding
     */
    omit?: PlayWeeklyStandingOmit<ExtArgs> | null
    /**
     * The data needed to create a PlayWeeklyStanding.
     */
    data: XOR<PlayWeeklyStandingCreateInput, PlayWeeklyStandingUncheckedCreateInput>
  }

  /**
   * PlayWeeklyStanding createMany
   */
  export type PlayWeeklyStandingCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many PlayWeeklyStandings.
     */
    data: PlayWeeklyStandingCreateManyInput | PlayWeeklyStandingCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * PlayWeeklyStanding createManyAndReturn
   */
  export type PlayWeeklyStandingCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayWeeklyStanding
     */
    select?: PlayWeeklyStandingSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PlayWeeklyStanding
     */
    omit?: PlayWeeklyStandingOmit<ExtArgs> | null
    /**
     * The data used to create many PlayWeeklyStandings.
     */
    data: PlayWeeklyStandingCreateManyInput | PlayWeeklyStandingCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * PlayWeeklyStanding update
   */
  export type PlayWeeklyStandingUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayWeeklyStanding
     */
    select?: PlayWeeklyStandingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayWeeklyStanding
     */
    omit?: PlayWeeklyStandingOmit<ExtArgs> | null
    /**
     * The data needed to update a PlayWeeklyStanding.
     */
    data: XOR<PlayWeeklyStandingUpdateInput, PlayWeeklyStandingUncheckedUpdateInput>
    /**
     * Choose, which PlayWeeklyStanding to update.
     */
    where: PlayWeeklyStandingWhereUniqueInput
  }

  /**
   * PlayWeeklyStanding updateMany
   */
  export type PlayWeeklyStandingUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update PlayWeeklyStandings.
     */
    data: XOR<PlayWeeklyStandingUpdateManyMutationInput, PlayWeeklyStandingUncheckedUpdateManyInput>
    /**
     * Filter which PlayWeeklyStandings to update
     */
    where?: PlayWeeklyStandingWhereInput
    /**
     * Limit how many PlayWeeklyStandings to update.
     */
    limit?: number
  }

  /**
   * PlayWeeklyStanding updateManyAndReturn
   */
  export type PlayWeeklyStandingUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayWeeklyStanding
     */
    select?: PlayWeeklyStandingSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PlayWeeklyStanding
     */
    omit?: PlayWeeklyStandingOmit<ExtArgs> | null
    /**
     * The data used to update PlayWeeklyStandings.
     */
    data: XOR<PlayWeeklyStandingUpdateManyMutationInput, PlayWeeklyStandingUncheckedUpdateManyInput>
    /**
     * Filter which PlayWeeklyStandings to update
     */
    where?: PlayWeeklyStandingWhereInput
    /**
     * Limit how many PlayWeeklyStandings to update.
     */
    limit?: number
  }

  /**
   * PlayWeeklyStanding upsert
   */
  export type PlayWeeklyStandingUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayWeeklyStanding
     */
    select?: PlayWeeklyStandingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayWeeklyStanding
     */
    omit?: PlayWeeklyStandingOmit<ExtArgs> | null
    /**
     * The filter to search for the PlayWeeklyStanding to update in case it exists.
     */
    where: PlayWeeklyStandingWhereUniqueInput
    /**
     * In case the PlayWeeklyStanding found by the `where` argument doesn't exist, create a new PlayWeeklyStanding with this data.
     */
    create: XOR<PlayWeeklyStandingCreateInput, PlayWeeklyStandingUncheckedCreateInput>
    /**
     * In case the PlayWeeklyStanding was found with the provided `where` argument, update it with this data.
     */
    update: XOR<PlayWeeklyStandingUpdateInput, PlayWeeklyStandingUncheckedUpdateInput>
  }

  /**
   * PlayWeeklyStanding delete
   */
  export type PlayWeeklyStandingDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayWeeklyStanding
     */
    select?: PlayWeeklyStandingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayWeeklyStanding
     */
    omit?: PlayWeeklyStandingOmit<ExtArgs> | null
    /**
     * Filter which PlayWeeklyStanding to delete.
     */
    where: PlayWeeklyStandingWhereUniqueInput
  }

  /**
   * PlayWeeklyStanding deleteMany
   */
  export type PlayWeeklyStandingDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PlayWeeklyStandings to delete
     */
    where?: PlayWeeklyStandingWhereInput
    /**
     * Limit how many PlayWeeklyStandings to delete.
     */
    limit?: number
  }

  /**
   * PlayWeeklyStanding without action
   */
  export type PlayWeeklyStandingDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayWeeklyStanding
     */
    select?: PlayWeeklyStandingSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayWeeklyStanding
     */
    omit?: PlayWeeklyStandingOmit<ExtArgs> | null
  }


  /**
   * Model PlayRoom
   */

  export type AggregatePlayRoom = {
    _count: PlayRoomCountAggregateOutputType | null
    _min: PlayRoomMinAggregateOutputType | null
    _max: PlayRoomMaxAggregateOutputType | null
  }

  export type PlayRoomMinAggregateOutputType = {
    id: string | null
    code: string | null
    realm: string | null
    gameKey: string | null
    hostUserId: string | null
    guestUserId: string | null
    status: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type PlayRoomMaxAggregateOutputType = {
    id: string | null
    code: string | null
    realm: string | null
    gameKey: string | null
    hostUserId: string | null
    guestUserId: string | null
    status: string | null
    createdAt: Date | null
    updatedAt: Date | null
  }

  export type PlayRoomCountAggregateOutputType = {
    id: number
    code: number
    realm: number
    gameKey: number
    hostUserId: number
    guestUserId: number
    status: number
    state: number
    createdAt: number
    updatedAt: number
    _all: number
  }


  export type PlayRoomMinAggregateInputType = {
    id?: true
    code?: true
    realm?: true
    gameKey?: true
    hostUserId?: true
    guestUserId?: true
    status?: true
    createdAt?: true
    updatedAt?: true
  }

  export type PlayRoomMaxAggregateInputType = {
    id?: true
    code?: true
    realm?: true
    gameKey?: true
    hostUserId?: true
    guestUserId?: true
    status?: true
    createdAt?: true
    updatedAt?: true
  }

  export type PlayRoomCountAggregateInputType = {
    id?: true
    code?: true
    realm?: true
    gameKey?: true
    hostUserId?: true
    guestUserId?: true
    status?: true
    state?: true
    createdAt?: true
    updatedAt?: true
    _all?: true
  }

  export type PlayRoomAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PlayRoom to aggregate.
     */
    where?: PlayRoomWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayRooms to fetch.
     */
    orderBy?: PlayRoomOrderByWithRelationInput | PlayRoomOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: PlayRoomWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayRooms from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayRooms.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned PlayRooms
    **/
    _count?: true | PlayRoomCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: PlayRoomMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: PlayRoomMaxAggregateInputType
  }

  export type GetPlayRoomAggregateType<T extends PlayRoomAggregateArgs> = {
        [P in keyof T & keyof AggregatePlayRoom]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregatePlayRoom[P]>
      : GetScalarType<T[P], AggregatePlayRoom[P]>
  }




  export type PlayRoomGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PlayRoomWhereInput
    orderBy?: PlayRoomOrderByWithAggregationInput | PlayRoomOrderByWithAggregationInput[]
    by: PlayRoomScalarFieldEnum[] | PlayRoomScalarFieldEnum
    having?: PlayRoomScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: PlayRoomCountAggregateInputType | true
    _min?: PlayRoomMinAggregateInputType
    _max?: PlayRoomMaxAggregateInputType
  }

  export type PlayRoomGroupByOutputType = {
    id: string
    code: string
    realm: string
    gameKey: string
    hostUserId: string
    guestUserId: string | null
    status: string
    state: JsonValue
    createdAt: Date
    updatedAt: Date
    _count: PlayRoomCountAggregateOutputType | null
    _min: PlayRoomMinAggregateOutputType | null
    _max: PlayRoomMaxAggregateOutputType | null
  }

  type GetPlayRoomGroupByPayload<T extends PlayRoomGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<PlayRoomGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof PlayRoomGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], PlayRoomGroupByOutputType[P]>
            : GetScalarType<T[P], PlayRoomGroupByOutputType[P]>
        }
      >
    >


  export type PlayRoomSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    code?: boolean
    realm?: boolean
    gameKey?: boolean
    hostUserId?: boolean
    guestUserId?: boolean
    status?: boolean
    state?: boolean
    createdAt?: boolean
    updatedAt?: boolean
    invites?: boolean | PlayRoom$invitesArgs<ExtArgs>
    _count?: boolean | PlayRoomCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["playRoom"]>

  export type PlayRoomSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    code?: boolean
    realm?: boolean
    gameKey?: boolean
    hostUserId?: boolean
    guestUserId?: boolean
    status?: boolean
    state?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["playRoom"]>

  export type PlayRoomSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    code?: boolean
    realm?: boolean
    gameKey?: boolean
    hostUserId?: boolean
    guestUserId?: boolean
    status?: boolean
    state?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["playRoom"]>

  export type PlayRoomSelectScalar = {
    id?: boolean
    code?: boolean
    realm?: boolean
    gameKey?: boolean
    hostUserId?: boolean
    guestUserId?: boolean
    status?: boolean
    state?: boolean
    createdAt?: boolean
    updatedAt?: boolean
  }

  export type PlayRoomOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "code" | "realm" | "gameKey" | "hostUserId" | "guestUserId" | "status" | "state" | "createdAt" | "updatedAt", ExtArgs["result"]["playRoom"]>
  export type PlayRoomInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    invites?: boolean | PlayRoom$invitesArgs<ExtArgs>
    _count?: boolean | PlayRoomCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type PlayRoomIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type PlayRoomIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $PlayRoomPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "PlayRoom"
    objects: {
      invites: Prisma.$PlayInvitePayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      code: string
      realm: string
      gameKey: string
      hostUserId: string
      guestUserId: string | null
      status: string
      state: Prisma.JsonValue
      createdAt: Date
      updatedAt: Date
    }, ExtArgs["result"]["playRoom"]>
    composites: {}
  }

  type PlayRoomGetPayload<S extends boolean | null | undefined | PlayRoomDefaultArgs> = $Result.GetResult<Prisma.$PlayRoomPayload, S>

  type PlayRoomCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<PlayRoomFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: PlayRoomCountAggregateInputType | true
    }

  export interface PlayRoomDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['PlayRoom'], meta: { name: 'PlayRoom' } }
    /**
     * Find zero or one PlayRoom that matches the filter.
     * @param {PlayRoomFindUniqueArgs} args - Arguments to find a PlayRoom
     * @example
     * // Get one PlayRoom
     * const playRoom = await prisma.playRoom.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends PlayRoomFindUniqueArgs>(args: SelectSubset<T, PlayRoomFindUniqueArgs<ExtArgs>>): Prisma__PlayRoomClient<$Result.GetResult<Prisma.$PlayRoomPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one PlayRoom that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {PlayRoomFindUniqueOrThrowArgs} args - Arguments to find a PlayRoom
     * @example
     * // Get one PlayRoom
     * const playRoom = await prisma.playRoom.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends PlayRoomFindUniqueOrThrowArgs>(args: SelectSubset<T, PlayRoomFindUniqueOrThrowArgs<ExtArgs>>): Prisma__PlayRoomClient<$Result.GetResult<Prisma.$PlayRoomPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PlayRoom that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayRoomFindFirstArgs} args - Arguments to find a PlayRoom
     * @example
     * // Get one PlayRoom
     * const playRoom = await prisma.playRoom.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends PlayRoomFindFirstArgs>(args?: SelectSubset<T, PlayRoomFindFirstArgs<ExtArgs>>): Prisma__PlayRoomClient<$Result.GetResult<Prisma.$PlayRoomPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PlayRoom that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayRoomFindFirstOrThrowArgs} args - Arguments to find a PlayRoom
     * @example
     * // Get one PlayRoom
     * const playRoom = await prisma.playRoom.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends PlayRoomFindFirstOrThrowArgs>(args?: SelectSubset<T, PlayRoomFindFirstOrThrowArgs<ExtArgs>>): Prisma__PlayRoomClient<$Result.GetResult<Prisma.$PlayRoomPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more PlayRooms that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayRoomFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all PlayRooms
     * const playRooms = await prisma.playRoom.findMany()
     * 
     * // Get first 10 PlayRooms
     * const playRooms = await prisma.playRoom.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const playRoomWithIdOnly = await prisma.playRoom.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends PlayRoomFindManyArgs>(args?: SelectSubset<T, PlayRoomFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayRoomPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a PlayRoom.
     * @param {PlayRoomCreateArgs} args - Arguments to create a PlayRoom.
     * @example
     * // Create one PlayRoom
     * const PlayRoom = await prisma.playRoom.create({
     *   data: {
     *     // ... data to create a PlayRoom
     *   }
     * })
     * 
     */
    create<T extends PlayRoomCreateArgs>(args: SelectSubset<T, PlayRoomCreateArgs<ExtArgs>>): Prisma__PlayRoomClient<$Result.GetResult<Prisma.$PlayRoomPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many PlayRooms.
     * @param {PlayRoomCreateManyArgs} args - Arguments to create many PlayRooms.
     * @example
     * // Create many PlayRooms
     * const playRoom = await prisma.playRoom.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends PlayRoomCreateManyArgs>(args?: SelectSubset<T, PlayRoomCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many PlayRooms and returns the data saved in the database.
     * @param {PlayRoomCreateManyAndReturnArgs} args - Arguments to create many PlayRooms.
     * @example
     * // Create many PlayRooms
     * const playRoom = await prisma.playRoom.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many PlayRooms and only return the `id`
     * const playRoomWithIdOnly = await prisma.playRoom.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends PlayRoomCreateManyAndReturnArgs>(args?: SelectSubset<T, PlayRoomCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayRoomPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a PlayRoom.
     * @param {PlayRoomDeleteArgs} args - Arguments to delete one PlayRoom.
     * @example
     * // Delete one PlayRoom
     * const PlayRoom = await prisma.playRoom.delete({
     *   where: {
     *     // ... filter to delete one PlayRoom
     *   }
     * })
     * 
     */
    delete<T extends PlayRoomDeleteArgs>(args: SelectSubset<T, PlayRoomDeleteArgs<ExtArgs>>): Prisma__PlayRoomClient<$Result.GetResult<Prisma.$PlayRoomPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one PlayRoom.
     * @param {PlayRoomUpdateArgs} args - Arguments to update one PlayRoom.
     * @example
     * // Update one PlayRoom
     * const playRoom = await prisma.playRoom.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends PlayRoomUpdateArgs>(args: SelectSubset<T, PlayRoomUpdateArgs<ExtArgs>>): Prisma__PlayRoomClient<$Result.GetResult<Prisma.$PlayRoomPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more PlayRooms.
     * @param {PlayRoomDeleteManyArgs} args - Arguments to filter PlayRooms to delete.
     * @example
     * // Delete a few PlayRooms
     * const { count } = await prisma.playRoom.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends PlayRoomDeleteManyArgs>(args?: SelectSubset<T, PlayRoomDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PlayRooms.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayRoomUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many PlayRooms
     * const playRoom = await prisma.playRoom.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends PlayRoomUpdateManyArgs>(args: SelectSubset<T, PlayRoomUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PlayRooms and returns the data updated in the database.
     * @param {PlayRoomUpdateManyAndReturnArgs} args - Arguments to update many PlayRooms.
     * @example
     * // Update many PlayRooms
     * const playRoom = await prisma.playRoom.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more PlayRooms and only return the `id`
     * const playRoomWithIdOnly = await prisma.playRoom.updateManyAndReturn({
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
    updateManyAndReturn<T extends PlayRoomUpdateManyAndReturnArgs>(args: SelectSubset<T, PlayRoomUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayRoomPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one PlayRoom.
     * @param {PlayRoomUpsertArgs} args - Arguments to update or create a PlayRoom.
     * @example
     * // Update or create a PlayRoom
     * const playRoom = await prisma.playRoom.upsert({
     *   create: {
     *     // ... data to create a PlayRoom
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the PlayRoom we want to update
     *   }
     * })
     */
    upsert<T extends PlayRoomUpsertArgs>(args: SelectSubset<T, PlayRoomUpsertArgs<ExtArgs>>): Prisma__PlayRoomClient<$Result.GetResult<Prisma.$PlayRoomPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of PlayRooms.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayRoomCountArgs} args - Arguments to filter PlayRooms to count.
     * @example
     * // Count the number of PlayRooms
     * const count = await prisma.playRoom.count({
     *   where: {
     *     // ... the filter for the PlayRooms we want to count
     *   }
     * })
    **/
    count<T extends PlayRoomCountArgs>(
      args?: Subset<T, PlayRoomCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], PlayRoomCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a PlayRoom.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayRoomAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends PlayRoomAggregateArgs>(args: Subset<T, PlayRoomAggregateArgs>): Prisma.PrismaPromise<GetPlayRoomAggregateType<T>>

    /**
     * Group by PlayRoom.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayRoomGroupByArgs} args - Group by arguments.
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
      T extends PlayRoomGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: PlayRoomGroupByArgs['orderBy'] }
        : { orderBy?: PlayRoomGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, PlayRoomGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetPlayRoomGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the PlayRoom model
   */
  readonly fields: PlayRoomFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for PlayRoom.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__PlayRoomClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    invites<T extends PlayRoom$invitesArgs<ExtArgs> = {}>(args?: Subset<T, PlayRoom$invitesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayInvitePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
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
   * Fields of the PlayRoom model
   */
  interface PlayRoomFieldRefs {
    readonly id: FieldRef<"PlayRoom", 'String'>
    readonly code: FieldRef<"PlayRoom", 'String'>
    readonly realm: FieldRef<"PlayRoom", 'String'>
    readonly gameKey: FieldRef<"PlayRoom", 'String'>
    readonly hostUserId: FieldRef<"PlayRoom", 'String'>
    readonly guestUserId: FieldRef<"PlayRoom", 'String'>
    readonly status: FieldRef<"PlayRoom", 'String'>
    readonly state: FieldRef<"PlayRoom", 'Json'>
    readonly createdAt: FieldRef<"PlayRoom", 'DateTime'>
    readonly updatedAt: FieldRef<"PlayRoom", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * PlayRoom findUnique
   */
  export type PlayRoomFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRoom
     */
    select?: PlayRoomSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRoom
     */
    omit?: PlayRoomOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayRoomInclude<ExtArgs> | null
    /**
     * Filter, which PlayRoom to fetch.
     */
    where: PlayRoomWhereUniqueInput
  }

  /**
   * PlayRoom findUniqueOrThrow
   */
  export type PlayRoomFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRoom
     */
    select?: PlayRoomSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRoom
     */
    omit?: PlayRoomOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayRoomInclude<ExtArgs> | null
    /**
     * Filter, which PlayRoom to fetch.
     */
    where: PlayRoomWhereUniqueInput
  }

  /**
   * PlayRoom findFirst
   */
  export type PlayRoomFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRoom
     */
    select?: PlayRoomSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRoom
     */
    omit?: PlayRoomOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayRoomInclude<ExtArgs> | null
    /**
     * Filter, which PlayRoom to fetch.
     */
    where?: PlayRoomWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayRooms to fetch.
     */
    orderBy?: PlayRoomOrderByWithRelationInput | PlayRoomOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PlayRooms.
     */
    cursor?: PlayRoomWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayRooms from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayRooms.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PlayRooms.
     */
    distinct?: PlayRoomScalarFieldEnum | PlayRoomScalarFieldEnum[]
  }

  /**
   * PlayRoom findFirstOrThrow
   */
  export type PlayRoomFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRoom
     */
    select?: PlayRoomSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRoom
     */
    omit?: PlayRoomOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayRoomInclude<ExtArgs> | null
    /**
     * Filter, which PlayRoom to fetch.
     */
    where?: PlayRoomWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayRooms to fetch.
     */
    orderBy?: PlayRoomOrderByWithRelationInput | PlayRoomOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PlayRooms.
     */
    cursor?: PlayRoomWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayRooms from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayRooms.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PlayRooms.
     */
    distinct?: PlayRoomScalarFieldEnum | PlayRoomScalarFieldEnum[]
  }

  /**
   * PlayRoom findMany
   */
  export type PlayRoomFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRoom
     */
    select?: PlayRoomSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRoom
     */
    omit?: PlayRoomOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayRoomInclude<ExtArgs> | null
    /**
     * Filter, which PlayRooms to fetch.
     */
    where?: PlayRoomWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayRooms to fetch.
     */
    orderBy?: PlayRoomOrderByWithRelationInput | PlayRoomOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing PlayRooms.
     */
    cursor?: PlayRoomWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayRooms from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayRooms.
     */
    skip?: number
    distinct?: PlayRoomScalarFieldEnum | PlayRoomScalarFieldEnum[]
  }

  /**
   * PlayRoom create
   */
  export type PlayRoomCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRoom
     */
    select?: PlayRoomSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRoom
     */
    omit?: PlayRoomOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayRoomInclude<ExtArgs> | null
    /**
     * The data needed to create a PlayRoom.
     */
    data: XOR<PlayRoomCreateInput, PlayRoomUncheckedCreateInput>
  }

  /**
   * PlayRoom createMany
   */
  export type PlayRoomCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many PlayRooms.
     */
    data: PlayRoomCreateManyInput | PlayRoomCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * PlayRoom createManyAndReturn
   */
  export type PlayRoomCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRoom
     */
    select?: PlayRoomSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRoom
     */
    omit?: PlayRoomOmit<ExtArgs> | null
    /**
     * The data used to create many PlayRooms.
     */
    data: PlayRoomCreateManyInput | PlayRoomCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * PlayRoom update
   */
  export type PlayRoomUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRoom
     */
    select?: PlayRoomSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRoom
     */
    omit?: PlayRoomOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayRoomInclude<ExtArgs> | null
    /**
     * The data needed to update a PlayRoom.
     */
    data: XOR<PlayRoomUpdateInput, PlayRoomUncheckedUpdateInput>
    /**
     * Choose, which PlayRoom to update.
     */
    where: PlayRoomWhereUniqueInput
  }

  /**
   * PlayRoom updateMany
   */
  export type PlayRoomUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update PlayRooms.
     */
    data: XOR<PlayRoomUpdateManyMutationInput, PlayRoomUncheckedUpdateManyInput>
    /**
     * Filter which PlayRooms to update
     */
    where?: PlayRoomWhereInput
    /**
     * Limit how many PlayRooms to update.
     */
    limit?: number
  }

  /**
   * PlayRoom updateManyAndReturn
   */
  export type PlayRoomUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRoom
     */
    select?: PlayRoomSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRoom
     */
    omit?: PlayRoomOmit<ExtArgs> | null
    /**
     * The data used to update PlayRooms.
     */
    data: XOR<PlayRoomUpdateManyMutationInput, PlayRoomUncheckedUpdateManyInput>
    /**
     * Filter which PlayRooms to update
     */
    where?: PlayRoomWhereInput
    /**
     * Limit how many PlayRooms to update.
     */
    limit?: number
  }

  /**
   * PlayRoom upsert
   */
  export type PlayRoomUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRoom
     */
    select?: PlayRoomSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRoom
     */
    omit?: PlayRoomOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayRoomInclude<ExtArgs> | null
    /**
     * The filter to search for the PlayRoom to update in case it exists.
     */
    where: PlayRoomWhereUniqueInput
    /**
     * In case the PlayRoom found by the `where` argument doesn't exist, create a new PlayRoom with this data.
     */
    create: XOR<PlayRoomCreateInput, PlayRoomUncheckedCreateInput>
    /**
     * In case the PlayRoom was found with the provided `where` argument, update it with this data.
     */
    update: XOR<PlayRoomUpdateInput, PlayRoomUncheckedUpdateInput>
  }

  /**
   * PlayRoom delete
   */
  export type PlayRoomDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRoom
     */
    select?: PlayRoomSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRoom
     */
    omit?: PlayRoomOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayRoomInclude<ExtArgs> | null
    /**
     * Filter which PlayRoom to delete.
     */
    where: PlayRoomWhereUniqueInput
  }

  /**
   * PlayRoom deleteMany
   */
  export type PlayRoomDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PlayRooms to delete
     */
    where?: PlayRoomWhereInput
    /**
     * Limit how many PlayRooms to delete.
     */
    limit?: number
  }

  /**
   * PlayRoom.invites
   */
  export type PlayRoom$invitesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayInvite
     */
    select?: PlayInviteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayInvite
     */
    omit?: PlayInviteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayInviteInclude<ExtArgs> | null
    where?: PlayInviteWhereInput
    orderBy?: PlayInviteOrderByWithRelationInput | PlayInviteOrderByWithRelationInput[]
    cursor?: PlayInviteWhereUniqueInput
    take?: number
    skip?: number
    distinct?: PlayInviteScalarFieldEnum | PlayInviteScalarFieldEnum[]
  }

  /**
   * PlayRoom without action
   */
  export type PlayRoomDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayRoom
     */
    select?: PlayRoomSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayRoom
     */
    omit?: PlayRoomOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayRoomInclude<ExtArgs> | null
  }


  /**
   * Model PlayInvite
   */

  export type AggregatePlayInvite = {
    _count: PlayInviteCountAggregateOutputType | null
    _min: PlayInviteMinAggregateOutputType | null
    _max: PlayInviteMaxAggregateOutputType | null
  }

  export type PlayInviteMinAggregateOutputType = {
    id: string | null
    roomId: string | null
    fromUserId: string | null
    fromUsername: string | null
    toUserId: string | null
    realm: string | null
    gameKey: string | null
    status: string | null
    createdAt: Date | null
  }

  export type PlayInviteMaxAggregateOutputType = {
    id: string | null
    roomId: string | null
    fromUserId: string | null
    fromUsername: string | null
    toUserId: string | null
    realm: string | null
    gameKey: string | null
    status: string | null
    createdAt: Date | null
  }

  export type PlayInviteCountAggregateOutputType = {
    id: number
    roomId: number
    fromUserId: number
    fromUsername: number
    toUserId: number
    realm: number
    gameKey: number
    status: number
    createdAt: number
    _all: number
  }


  export type PlayInviteMinAggregateInputType = {
    id?: true
    roomId?: true
    fromUserId?: true
    fromUsername?: true
    toUserId?: true
    realm?: true
    gameKey?: true
    status?: true
    createdAt?: true
  }

  export type PlayInviteMaxAggregateInputType = {
    id?: true
    roomId?: true
    fromUserId?: true
    fromUsername?: true
    toUserId?: true
    realm?: true
    gameKey?: true
    status?: true
    createdAt?: true
  }

  export type PlayInviteCountAggregateInputType = {
    id?: true
    roomId?: true
    fromUserId?: true
    fromUsername?: true
    toUserId?: true
    realm?: true
    gameKey?: true
    status?: true
    createdAt?: true
    _all?: true
  }

  export type PlayInviteAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PlayInvite to aggregate.
     */
    where?: PlayInviteWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayInvites to fetch.
     */
    orderBy?: PlayInviteOrderByWithRelationInput | PlayInviteOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: PlayInviteWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayInvites from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayInvites.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned PlayInvites
    **/
    _count?: true | PlayInviteCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: PlayInviteMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: PlayInviteMaxAggregateInputType
  }

  export type GetPlayInviteAggregateType<T extends PlayInviteAggregateArgs> = {
        [P in keyof T & keyof AggregatePlayInvite]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregatePlayInvite[P]>
      : GetScalarType<T[P], AggregatePlayInvite[P]>
  }




  export type PlayInviteGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: PlayInviteWhereInput
    orderBy?: PlayInviteOrderByWithAggregationInput | PlayInviteOrderByWithAggregationInput[]
    by: PlayInviteScalarFieldEnum[] | PlayInviteScalarFieldEnum
    having?: PlayInviteScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: PlayInviteCountAggregateInputType | true
    _min?: PlayInviteMinAggregateInputType
    _max?: PlayInviteMaxAggregateInputType
  }

  export type PlayInviteGroupByOutputType = {
    id: string
    roomId: string
    fromUserId: string
    fromUsername: string | null
    toUserId: string
    realm: string
    gameKey: string
    status: string
    createdAt: Date
    _count: PlayInviteCountAggregateOutputType | null
    _min: PlayInviteMinAggregateOutputType | null
    _max: PlayInviteMaxAggregateOutputType | null
  }

  type GetPlayInviteGroupByPayload<T extends PlayInviteGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<PlayInviteGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof PlayInviteGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], PlayInviteGroupByOutputType[P]>
            : GetScalarType<T[P], PlayInviteGroupByOutputType[P]>
        }
      >
    >


  export type PlayInviteSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    roomId?: boolean
    fromUserId?: boolean
    fromUsername?: boolean
    toUserId?: boolean
    realm?: boolean
    gameKey?: boolean
    status?: boolean
    createdAt?: boolean
    room?: boolean | PlayRoomDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["playInvite"]>

  export type PlayInviteSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    roomId?: boolean
    fromUserId?: boolean
    fromUsername?: boolean
    toUserId?: boolean
    realm?: boolean
    gameKey?: boolean
    status?: boolean
    createdAt?: boolean
    room?: boolean | PlayRoomDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["playInvite"]>

  export type PlayInviteSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    roomId?: boolean
    fromUserId?: boolean
    fromUsername?: boolean
    toUserId?: boolean
    realm?: boolean
    gameKey?: boolean
    status?: boolean
    createdAt?: boolean
    room?: boolean | PlayRoomDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["playInvite"]>

  export type PlayInviteSelectScalar = {
    id?: boolean
    roomId?: boolean
    fromUserId?: boolean
    fromUsername?: boolean
    toUserId?: boolean
    realm?: boolean
    gameKey?: boolean
    status?: boolean
    createdAt?: boolean
  }

  export type PlayInviteOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "roomId" | "fromUserId" | "fromUsername" | "toUserId" | "realm" | "gameKey" | "status" | "createdAt", ExtArgs["result"]["playInvite"]>
  export type PlayInviteInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    room?: boolean | PlayRoomDefaultArgs<ExtArgs>
  }
  export type PlayInviteIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    room?: boolean | PlayRoomDefaultArgs<ExtArgs>
  }
  export type PlayInviteIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    room?: boolean | PlayRoomDefaultArgs<ExtArgs>
  }

  export type $PlayInvitePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "PlayInvite"
    objects: {
      room: Prisma.$PlayRoomPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      roomId: string
      fromUserId: string
      fromUsername: string | null
      toUserId: string
      realm: string
      gameKey: string
      status: string
      createdAt: Date
    }, ExtArgs["result"]["playInvite"]>
    composites: {}
  }

  type PlayInviteGetPayload<S extends boolean | null | undefined | PlayInviteDefaultArgs> = $Result.GetResult<Prisma.$PlayInvitePayload, S>

  type PlayInviteCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<PlayInviteFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: PlayInviteCountAggregateInputType | true
    }

  export interface PlayInviteDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['PlayInvite'], meta: { name: 'PlayInvite' } }
    /**
     * Find zero or one PlayInvite that matches the filter.
     * @param {PlayInviteFindUniqueArgs} args - Arguments to find a PlayInvite
     * @example
     * // Get one PlayInvite
     * const playInvite = await prisma.playInvite.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends PlayInviteFindUniqueArgs>(args: SelectSubset<T, PlayInviteFindUniqueArgs<ExtArgs>>): Prisma__PlayInviteClient<$Result.GetResult<Prisma.$PlayInvitePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one PlayInvite that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {PlayInviteFindUniqueOrThrowArgs} args - Arguments to find a PlayInvite
     * @example
     * // Get one PlayInvite
     * const playInvite = await prisma.playInvite.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends PlayInviteFindUniqueOrThrowArgs>(args: SelectSubset<T, PlayInviteFindUniqueOrThrowArgs<ExtArgs>>): Prisma__PlayInviteClient<$Result.GetResult<Prisma.$PlayInvitePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PlayInvite that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayInviteFindFirstArgs} args - Arguments to find a PlayInvite
     * @example
     * // Get one PlayInvite
     * const playInvite = await prisma.playInvite.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends PlayInviteFindFirstArgs>(args?: SelectSubset<T, PlayInviteFindFirstArgs<ExtArgs>>): Prisma__PlayInviteClient<$Result.GetResult<Prisma.$PlayInvitePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first PlayInvite that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayInviteFindFirstOrThrowArgs} args - Arguments to find a PlayInvite
     * @example
     * // Get one PlayInvite
     * const playInvite = await prisma.playInvite.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends PlayInviteFindFirstOrThrowArgs>(args?: SelectSubset<T, PlayInviteFindFirstOrThrowArgs<ExtArgs>>): Prisma__PlayInviteClient<$Result.GetResult<Prisma.$PlayInvitePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more PlayInvites that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayInviteFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all PlayInvites
     * const playInvites = await prisma.playInvite.findMany()
     * 
     * // Get first 10 PlayInvites
     * const playInvites = await prisma.playInvite.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const playInviteWithIdOnly = await prisma.playInvite.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends PlayInviteFindManyArgs>(args?: SelectSubset<T, PlayInviteFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayInvitePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a PlayInvite.
     * @param {PlayInviteCreateArgs} args - Arguments to create a PlayInvite.
     * @example
     * // Create one PlayInvite
     * const PlayInvite = await prisma.playInvite.create({
     *   data: {
     *     // ... data to create a PlayInvite
     *   }
     * })
     * 
     */
    create<T extends PlayInviteCreateArgs>(args: SelectSubset<T, PlayInviteCreateArgs<ExtArgs>>): Prisma__PlayInviteClient<$Result.GetResult<Prisma.$PlayInvitePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many PlayInvites.
     * @param {PlayInviteCreateManyArgs} args - Arguments to create many PlayInvites.
     * @example
     * // Create many PlayInvites
     * const playInvite = await prisma.playInvite.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends PlayInviteCreateManyArgs>(args?: SelectSubset<T, PlayInviteCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many PlayInvites and returns the data saved in the database.
     * @param {PlayInviteCreateManyAndReturnArgs} args - Arguments to create many PlayInvites.
     * @example
     * // Create many PlayInvites
     * const playInvite = await prisma.playInvite.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many PlayInvites and only return the `id`
     * const playInviteWithIdOnly = await prisma.playInvite.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends PlayInviteCreateManyAndReturnArgs>(args?: SelectSubset<T, PlayInviteCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayInvitePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a PlayInvite.
     * @param {PlayInviteDeleteArgs} args - Arguments to delete one PlayInvite.
     * @example
     * // Delete one PlayInvite
     * const PlayInvite = await prisma.playInvite.delete({
     *   where: {
     *     // ... filter to delete one PlayInvite
     *   }
     * })
     * 
     */
    delete<T extends PlayInviteDeleteArgs>(args: SelectSubset<T, PlayInviteDeleteArgs<ExtArgs>>): Prisma__PlayInviteClient<$Result.GetResult<Prisma.$PlayInvitePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one PlayInvite.
     * @param {PlayInviteUpdateArgs} args - Arguments to update one PlayInvite.
     * @example
     * // Update one PlayInvite
     * const playInvite = await prisma.playInvite.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends PlayInviteUpdateArgs>(args: SelectSubset<T, PlayInviteUpdateArgs<ExtArgs>>): Prisma__PlayInviteClient<$Result.GetResult<Prisma.$PlayInvitePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more PlayInvites.
     * @param {PlayInviteDeleteManyArgs} args - Arguments to filter PlayInvites to delete.
     * @example
     * // Delete a few PlayInvites
     * const { count } = await prisma.playInvite.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends PlayInviteDeleteManyArgs>(args?: SelectSubset<T, PlayInviteDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PlayInvites.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayInviteUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many PlayInvites
     * const playInvite = await prisma.playInvite.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends PlayInviteUpdateManyArgs>(args: SelectSubset<T, PlayInviteUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more PlayInvites and returns the data updated in the database.
     * @param {PlayInviteUpdateManyAndReturnArgs} args - Arguments to update many PlayInvites.
     * @example
     * // Update many PlayInvites
     * const playInvite = await prisma.playInvite.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more PlayInvites and only return the `id`
     * const playInviteWithIdOnly = await prisma.playInvite.updateManyAndReturn({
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
    updateManyAndReturn<T extends PlayInviteUpdateManyAndReturnArgs>(args: SelectSubset<T, PlayInviteUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$PlayInvitePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one PlayInvite.
     * @param {PlayInviteUpsertArgs} args - Arguments to update or create a PlayInvite.
     * @example
     * // Update or create a PlayInvite
     * const playInvite = await prisma.playInvite.upsert({
     *   create: {
     *     // ... data to create a PlayInvite
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the PlayInvite we want to update
     *   }
     * })
     */
    upsert<T extends PlayInviteUpsertArgs>(args: SelectSubset<T, PlayInviteUpsertArgs<ExtArgs>>): Prisma__PlayInviteClient<$Result.GetResult<Prisma.$PlayInvitePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of PlayInvites.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayInviteCountArgs} args - Arguments to filter PlayInvites to count.
     * @example
     * // Count the number of PlayInvites
     * const count = await prisma.playInvite.count({
     *   where: {
     *     // ... the filter for the PlayInvites we want to count
     *   }
     * })
    **/
    count<T extends PlayInviteCountArgs>(
      args?: Subset<T, PlayInviteCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], PlayInviteCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a PlayInvite.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayInviteAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends PlayInviteAggregateArgs>(args: Subset<T, PlayInviteAggregateArgs>): Prisma.PrismaPromise<GetPlayInviteAggregateType<T>>

    /**
     * Group by PlayInvite.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {PlayInviteGroupByArgs} args - Group by arguments.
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
      T extends PlayInviteGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: PlayInviteGroupByArgs['orderBy'] }
        : { orderBy?: PlayInviteGroupByArgs['orderBy'] },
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
    >(args: SubsetIntersection<T, PlayInviteGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetPlayInviteGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the PlayInvite model
   */
  readonly fields: PlayInviteFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for PlayInvite.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__PlayInviteClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    room<T extends PlayRoomDefaultArgs<ExtArgs> = {}>(args?: Subset<T, PlayRoomDefaultArgs<ExtArgs>>): Prisma__PlayRoomClient<$Result.GetResult<Prisma.$PlayRoomPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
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
   * Fields of the PlayInvite model
   */
  interface PlayInviteFieldRefs {
    readonly id: FieldRef<"PlayInvite", 'String'>
    readonly roomId: FieldRef<"PlayInvite", 'String'>
    readonly fromUserId: FieldRef<"PlayInvite", 'String'>
    readonly fromUsername: FieldRef<"PlayInvite", 'String'>
    readonly toUserId: FieldRef<"PlayInvite", 'String'>
    readonly realm: FieldRef<"PlayInvite", 'String'>
    readonly gameKey: FieldRef<"PlayInvite", 'String'>
    readonly status: FieldRef<"PlayInvite", 'String'>
    readonly createdAt: FieldRef<"PlayInvite", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * PlayInvite findUnique
   */
  export type PlayInviteFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayInvite
     */
    select?: PlayInviteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayInvite
     */
    omit?: PlayInviteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayInviteInclude<ExtArgs> | null
    /**
     * Filter, which PlayInvite to fetch.
     */
    where: PlayInviteWhereUniqueInput
  }

  /**
   * PlayInvite findUniqueOrThrow
   */
  export type PlayInviteFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayInvite
     */
    select?: PlayInviteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayInvite
     */
    omit?: PlayInviteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayInviteInclude<ExtArgs> | null
    /**
     * Filter, which PlayInvite to fetch.
     */
    where: PlayInviteWhereUniqueInput
  }

  /**
   * PlayInvite findFirst
   */
  export type PlayInviteFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayInvite
     */
    select?: PlayInviteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayInvite
     */
    omit?: PlayInviteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayInviteInclude<ExtArgs> | null
    /**
     * Filter, which PlayInvite to fetch.
     */
    where?: PlayInviteWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayInvites to fetch.
     */
    orderBy?: PlayInviteOrderByWithRelationInput | PlayInviteOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PlayInvites.
     */
    cursor?: PlayInviteWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayInvites from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayInvites.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PlayInvites.
     */
    distinct?: PlayInviteScalarFieldEnum | PlayInviteScalarFieldEnum[]
  }

  /**
   * PlayInvite findFirstOrThrow
   */
  export type PlayInviteFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayInvite
     */
    select?: PlayInviteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayInvite
     */
    omit?: PlayInviteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayInviteInclude<ExtArgs> | null
    /**
     * Filter, which PlayInvite to fetch.
     */
    where?: PlayInviteWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayInvites to fetch.
     */
    orderBy?: PlayInviteOrderByWithRelationInput | PlayInviteOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for PlayInvites.
     */
    cursor?: PlayInviteWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayInvites from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayInvites.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of PlayInvites.
     */
    distinct?: PlayInviteScalarFieldEnum | PlayInviteScalarFieldEnum[]
  }

  /**
   * PlayInvite findMany
   */
  export type PlayInviteFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayInvite
     */
    select?: PlayInviteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayInvite
     */
    omit?: PlayInviteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayInviteInclude<ExtArgs> | null
    /**
     * Filter, which PlayInvites to fetch.
     */
    where?: PlayInviteWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of PlayInvites to fetch.
     */
    orderBy?: PlayInviteOrderByWithRelationInput | PlayInviteOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing PlayInvites.
     */
    cursor?: PlayInviteWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` PlayInvites from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` PlayInvites.
     */
    skip?: number
    distinct?: PlayInviteScalarFieldEnum | PlayInviteScalarFieldEnum[]
  }

  /**
   * PlayInvite create
   */
  export type PlayInviteCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayInvite
     */
    select?: PlayInviteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayInvite
     */
    omit?: PlayInviteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayInviteInclude<ExtArgs> | null
    /**
     * The data needed to create a PlayInvite.
     */
    data: XOR<PlayInviteCreateInput, PlayInviteUncheckedCreateInput>
  }

  /**
   * PlayInvite createMany
   */
  export type PlayInviteCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many PlayInvites.
     */
    data: PlayInviteCreateManyInput | PlayInviteCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * PlayInvite createManyAndReturn
   */
  export type PlayInviteCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayInvite
     */
    select?: PlayInviteSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PlayInvite
     */
    omit?: PlayInviteOmit<ExtArgs> | null
    /**
     * The data used to create many PlayInvites.
     */
    data: PlayInviteCreateManyInput | PlayInviteCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayInviteIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * PlayInvite update
   */
  export type PlayInviteUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayInvite
     */
    select?: PlayInviteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayInvite
     */
    omit?: PlayInviteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayInviteInclude<ExtArgs> | null
    /**
     * The data needed to update a PlayInvite.
     */
    data: XOR<PlayInviteUpdateInput, PlayInviteUncheckedUpdateInput>
    /**
     * Choose, which PlayInvite to update.
     */
    where: PlayInviteWhereUniqueInput
  }

  /**
   * PlayInvite updateMany
   */
  export type PlayInviteUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update PlayInvites.
     */
    data: XOR<PlayInviteUpdateManyMutationInput, PlayInviteUncheckedUpdateManyInput>
    /**
     * Filter which PlayInvites to update
     */
    where?: PlayInviteWhereInput
    /**
     * Limit how many PlayInvites to update.
     */
    limit?: number
  }

  /**
   * PlayInvite updateManyAndReturn
   */
  export type PlayInviteUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayInvite
     */
    select?: PlayInviteSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the PlayInvite
     */
    omit?: PlayInviteOmit<ExtArgs> | null
    /**
     * The data used to update PlayInvites.
     */
    data: XOR<PlayInviteUpdateManyMutationInput, PlayInviteUncheckedUpdateManyInput>
    /**
     * Filter which PlayInvites to update
     */
    where?: PlayInviteWhereInput
    /**
     * Limit how many PlayInvites to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayInviteIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * PlayInvite upsert
   */
  export type PlayInviteUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayInvite
     */
    select?: PlayInviteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayInvite
     */
    omit?: PlayInviteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayInviteInclude<ExtArgs> | null
    /**
     * The filter to search for the PlayInvite to update in case it exists.
     */
    where: PlayInviteWhereUniqueInput
    /**
     * In case the PlayInvite found by the `where` argument doesn't exist, create a new PlayInvite with this data.
     */
    create: XOR<PlayInviteCreateInput, PlayInviteUncheckedCreateInput>
    /**
     * In case the PlayInvite was found with the provided `where` argument, update it with this data.
     */
    update: XOR<PlayInviteUpdateInput, PlayInviteUncheckedUpdateInput>
  }

  /**
   * PlayInvite delete
   */
  export type PlayInviteDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayInvite
     */
    select?: PlayInviteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayInvite
     */
    omit?: PlayInviteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayInviteInclude<ExtArgs> | null
    /**
     * Filter which PlayInvite to delete.
     */
    where: PlayInviteWhereUniqueInput
  }

  /**
   * PlayInvite deleteMany
   */
  export type PlayInviteDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which PlayInvites to delete
     */
    where?: PlayInviteWhereInput
    /**
     * Limit how many PlayInvites to delete.
     */
    limit?: number
  }

  /**
   * PlayInvite without action
   */
  export type PlayInviteDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the PlayInvite
     */
    select?: PlayInviteSelect<ExtArgs> | null
    /**
     * Omit specific fields from the PlayInvite
     */
    omit?: PlayInviteOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: PlayInviteInclude<ExtArgs> | null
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


  export const GameMatchScalarFieldEnum: {
    id: 'id',
    kind: 'kind',
    mode: 'mode',
    status: 'status',
    creatorId: 'creatorId',
    winnerId: 'winnerId',
    rematchOfId: 'rematchOfId',
    turn: 'turn',
    eloDelta: 'eloDelta',
    state: 'state',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type GameMatchScalarFieldEnum = (typeof GameMatchScalarFieldEnum)[keyof typeof GameMatchScalarFieldEnum]


  export const GameParticipantScalarFieldEnum: {
    matchId: 'matchId',
    userId: 'userId',
    role: 'role',
    seat: 'seat',
    joinedAt: 'joinedAt'
  };

  export type GameParticipantScalarFieldEnum = (typeof GameParticipantScalarFieldEnum)[keyof typeof GameParticipantScalarFieldEnum]


  export const GameMoveScalarFieldEnum: {
    id: 'id',
    matchId: 'matchId',
    actorId: 'actorId',
    idempotencyKey: 'idempotencyKey',
    turn: 'turn',
    action: 'action',
    resultState: 'resultState',
    createdAt: 'createdAt'
  };

  export type GameMoveScalarFieldEnum = (typeof GameMoveScalarFieldEnum)[keyof typeof GameMoveScalarFieldEnum]


  export const PlayerRatingScalarFieldEnum: {
    userId: 'userId',
    kind: 'kind',
    elo: 'elo',
    wins: 'wins',
    losses: 'losses',
    draws: 'draws',
    gamesPlayed: 'gamesPlayed',
    updatedAt: 'updatedAt'
  };

  export type PlayerRatingScalarFieldEnum = (typeof PlayerRatingScalarFieldEnum)[keyof typeof PlayerRatingScalarFieldEnum]


  export const OutboxEventScalarFieldEnum: {
    id: 'id',
    topic: 'topic',
    payload: 'payload',
    publishedAt: 'publishedAt',
    createdAt: 'createdAt'
  };

  export type OutboxEventScalarFieldEnum = (typeof OutboxEventScalarFieldEnum)[keyof typeof OutboxEventScalarFieldEnum]


  export const GameOperationScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    idempotencyKey: 'idempotencyKey',
    matchId: 'matchId',
    action: 'action',
    createdAt: 'createdAt'
  };

  export type GameOperationScalarFieldEnum = (typeof GameOperationScalarFieldEnum)[keyof typeof GameOperationScalarFieldEnum]


  export const PlayRunSessionScalarFieldEnum: {
    id: 'id',
    userId: 'userId',
    gameKey: 'gameKey',
    weekKey: 'weekKey',
    status: 'status',
    score: 'score',
    coins: 'coins',
    distance: 'distance',
    maxMultiplier: 'maxMultiplier',
    durationMs: 'durationMs',
    idempotencyKey: 'idempotencyKey',
    startedAt: 'startedAt',
    finishedAt: 'finishedAt'
  };

  export type PlayRunSessionScalarFieldEnum = (typeof PlayRunSessionScalarFieldEnum)[keyof typeof PlayRunSessionScalarFieldEnum]


  export const PlayWeeklyStandingScalarFieldEnum: {
    weekKey: 'weekKey',
    gameKey: 'gameKey',
    userId: 'userId',
    bestScore: 'bestScore',
    totalScore: 'totalScore',
    totalCoins: 'totalCoins',
    runsCount: 'runsCount',
    username: 'username',
    displayName: 'displayName',
    avatarUrl: 'avatarUrl',
    updatedAt: 'updatedAt'
  };

  export type PlayWeeklyStandingScalarFieldEnum = (typeof PlayWeeklyStandingScalarFieldEnum)[keyof typeof PlayWeeklyStandingScalarFieldEnum]


  export const PlayRoomScalarFieldEnum: {
    id: 'id',
    code: 'code',
    realm: 'realm',
    gameKey: 'gameKey',
    hostUserId: 'hostUserId',
    guestUserId: 'guestUserId',
    status: 'status',
    state: 'state',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  export type PlayRoomScalarFieldEnum = (typeof PlayRoomScalarFieldEnum)[keyof typeof PlayRoomScalarFieldEnum]


  export const PlayInviteScalarFieldEnum: {
    id: 'id',
    roomId: 'roomId',
    fromUserId: 'fromUserId',
    fromUsername: 'fromUsername',
    toUserId: 'toUserId',
    realm: 'realm',
    gameKey: 'gameKey',
    status: 'status',
    createdAt: 'createdAt'
  };

  export type PlayInviteScalarFieldEnum = (typeof PlayInviteScalarFieldEnum)[keyof typeof PlayInviteScalarFieldEnum]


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
   * Reference to a field of type 'Json'
   */
  export type JsonFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Json'>
    


  /**
   * Reference to a field of type 'QueryMode'
   */
  export type EnumQueryModeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'QueryMode'>
    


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
   * Deep Input Types
   */


  export type GameMatchWhereInput = {
    AND?: GameMatchWhereInput | GameMatchWhereInput[]
    OR?: GameMatchWhereInput[]
    NOT?: GameMatchWhereInput | GameMatchWhereInput[]
    id?: UuidFilter<"GameMatch"> | string
    kind?: StringFilter<"GameMatch"> | string
    mode?: StringFilter<"GameMatch"> | string
    status?: StringFilter<"GameMatch"> | string
    creatorId?: UuidFilter<"GameMatch"> | string
    winnerId?: UuidNullableFilter<"GameMatch"> | string | null
    rematchOfId?: UuidNullableFilter<"GameMatch"> | string | null
    turn?: IntFilter<"GameMatch"> | number
    eloDelta?: IntFilter<"GameMatch"> | number
    state?: JsonFilter<"GameMatch">
    createdAt?: DateTimeFilter<"GameMatch"> | Date | string
    updatedAt?: DateTimeFilter<"GameMatch"> | Date | string
    players?: GameParticipantListRelationFilter
    moves?: GameMoveListRelationFilter
  }

  export type GameMatchOrderByWithRelationInput = {
    id?: SortOrder
    kind?: SortOrder
    mode?: SortOrder
    status?: SortOrder
    creatorId?: SortOrder
    winnerId?: SortOrderInput | SortOrder
    rematchOfId?: SortOrderInput | SortOrder
    turn?: SortOrder
    eloDelta?: SortOrder
    state?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    players?: GameParticipantOrderByRelationAggregateInput
    moves?: GameMoveOrderByRelationAggregateInput
  }

  export type GameMatchWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: GameMatchWhereInput | GameMatchWhereInput[]
    OR?: GameMatchWhereInput[]
    NOT?: GameMatchWhereInput | GameMatchWhereInput[]
    kind?: StringFilter<"GameMatch"> | string
    mode?: StringFilter<"GameMatch"> | string
    status?: StringFilter<"GameMatch"> | string
    creatorId?: UuidFilter<"GameMatch"> | string
    winnerId?: UuidNullableFilter<"GameMatch"> | string | null
    rematchOfId?: UuidNullableFilter<"GameMatch"> | string | null
    turn?: IntFilter<"GameMatch"> | number
    eloDelta?: IntFilter<"GameMatch"> | number
    state?: JsonFilter<"GameMatch">
    createdAt?: DateTimeFilter<"GameMatch"> | Date | string
    updatedAt?: DateTimeFilter<"GameMatch"> | Date | string
    players?: GameParticipantListRelationFilter
    moves?: GameMoveListRelationFilter
  }, "id">

  export type GameMatchOrderByWithAggregationInput = {
    id?: SortOrder
    kind?: SortOrder
    mode?: SortOrder
    status?: SortOrder
    creatorId?: SortOrder
    winnerId?: SortOrderInput | SortOrder
    rematchOfId?: SortOrderInput | SortOrder
    turn?: SortOrder
    eloDelta?: SortOrder
    state?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: GameMatchCountOrderByAggregateInput
    _avg?: GameMatchAvgOrderByAggregateInput
    _max?: GameMatchMaxOrderByAggregateInput
    _min?: GameMatchMinOrderByAggregateInput
    _sum?: GameMatchSumOrderByAggregateInput
  }

  export type GameMatchScalarWhereWithAggregatesInput = {
    AND?: GameMatchScalarWhereWithAggregatesInput | GameMatchScalarWhereWithAggregatesInput[]
    OR?: GameMatchScalarWhereWithAggregatesInput[]
    NOT?: GameMatchScalarWhereWithAggregatesInput | GameMatchScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"GameMatch"> | string
    kind?: StringWithAggregatesFilter<"GameMatch"> | string
    mode?: StringWithAggregatesFilter<"GameMatch"> | string
    status?: StringWithAggregatesFilter<"GameMatch"> | string
    creatorId?: UuidWithAggregatesFilter<"GameMatch"> | string
    winnerId?: UuidNullableWithAggregatesFilter<"GameMatch"> | string | null
    rematchOfId?: UuidNullableWithAggregatesFilter<"GameMatch"> | string | null
    turn?: IntWithAggregatesFilter<"GameMatch"> | number
    eloDelta?: IntWithAggregatesFilter<"GameMatch"> | number
    state?: JsonWithAggregatesFilter<"GameMatch">
    createdAt?: DateTimeWithAggregatesFilter<"GameMatch"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"GameMatch"> | Date | string
  }

  export type GameParticipantWhereInput = {
    AND?: GameParticipantWhereInput | GameParticipantWhereInput[]
    OR?: GameParticipantWhereInput[]
    NOT?: GameParticipantWhereInput | GameParticipantWhereInput[]
    matchId?: UuidFilter<"GameParticipant"> | string
    userId?: UuidFilter<"GameParticipant"> | string
    role?: StringFilter<"GameParticipant"> | string
    seat?: IntFilter<"GameParticipant"> | number
    joinedAt?: DateTimeFilter<"GameParticipant"> | Date | string
    match?: XOR<GameMatchScalarRelationFilter, GameMatchWhereInput>
  }

  export type GameParticipantOrderByWithRelationInput = {
    matchId?: SortOrder
    userId?: SortOrder
    role?: SortOrder
    seat?: SortOrder
    joinedAt?: SortOrder
    match?: GameMatchOrderByWithRelationInput
  }

  export type GameParticipantWhereUniqueInput = Prisma.AtLeast<{
    matchId_userId?: GameParticipantMatchIdUserIdCompoundUniqueInput
    AND?: GameParticipantWhereInput | GameParticipantWhereInput[]
    OR?: GameParticipantWhereInput[]
    NOT?: GameParticipantWhereInput | GameParticipantWhereInput[]
    matchId?: UuidFilter<"GameParticipant"> | string
    userId?: UuidFilter<"GameParticipant"> | string
    role?: StringFilter<"GameParticipant"> | string
    seat?: IntFilter<"GameParticipant"> | number
    joinedAt?: DateTimeFilter<"GameParticipant"> | Date | string
    match?: XOR<GameMatchScalarRelationFilter, GameMatchWhereInput>
  }, "matchId_userId">

  export type GameParticipantOrderByWithAggregationInput = {
    matchId?: SortOrder
    userId?: SortOrder
    role?: SortOrder
    seat?: SortOrder
    joinedAt?: SortOrder
    _count?: GameParticipantCountOrderByAggregateInput
    _avg?: GameParticipantAvgOrderByAggregateInput
    _max?: GameParticipantMaxOrderByAggregateInput
    _min?: GameParticipantMinOrderByAggregateInput
    _sum?: GameParticipantSumOrderByAggregateInput
  }

  export type GameParticipantScalarWhereWithAggregatesInput = {
    AND?: GameParticipantScalarWhereWithAggregatesInput | GameParticipantScalarWhereWithAggregatesInput[]
    OR?: GameParticipantScalarWhereWithAggregatesInput[]
    NOT?: GameParticipantScalarWhereWithAggregatesInput | GameParticipantScalarWhereWithAggregatesInput[]
    matchId?: UuidWithAggregatesFilter<"GameParticipant"> | string
    userId?: UuidWithAggregatesFilter<"GameParticipant"> | string
    role?: StringWithAggregatesFilter<"GameParticipant"> | string
    seat?: IntWithAggregatesFilter<"GameParticipant"> | number
    joinedAt?: DateTimeWithAggregatesFilter<"GameParticipant"> | Date | string
  }

  export type GameMoveWhereInput = {
    AND?: GameMoveWhereInput | GameMoveWhereInput[]
    OR?: GameMoveWhereInput[]
    NOT?: GameMoveWhereInput | GameMoveWhereInput[]
    id?: UuidFilter<"GameMove"> | string
    matchId?: UuidFilter<"GameMove"> | string
    actorId?: UuidFilter<"GameMove"> | string
    idempotencyKey?: UuidFilter<"GameMove"> | string
    turn?: IntFilter<"GameMove"> | number
    action?: JsonFilter<"GameMove">
    resultState?: JsonFilter<"GameMove">
    createdAt?: DateTimeFilter<"GameMove"> | Date | string
    match?: XOR<GameMatchScalarRelationFilter, GameMatchWhereInput>
  }

  export type GameMoveOrderByWithRelationInput = {
    id?: SortOrder
    matchId?: SortOrder
    actorId?: SortOrder
    idempotencyKey?: SortOrder
    turn?: SortOrder
    action?: SortOrder
    resultState?: SortOrder
    createdAt?: SortOrder
    match?: GameMatchOrderByWithRelationInput
  }

  export type GameMoveWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    matchId_idempotencyKey?: GameMoveMatchIdIdempotencyKeyCompoundUniqueInput
    AND?: GameMoveWhereInput | GameMoveWhereInput[]
    OR?: GameMoveWhereInput[]
    NOT?: GameMoveWhereInput | GameMoveWhereInput[]
    matchId?: UuidFilter<"GameMove"> | string
    actorId?: UuidFilter<"GameMove"> | string
    idempotencyKey?: UuidFilter<"GameMove"> | string
    turn?: IntFilter<"GameMove"> | number
    action?: JsonFilter<"GameMove">
    resultState?: JsonFilter<"GameMove">
    createdAt?: DateTimeFilter<"GameMove"> | Date | string
    match?: XOR<GameMatchScalarRelationFilter, GameMatchWhereInput>
  }, "id" | "matchId_idempotencyKey">

  export type GameMoveOrderByWithAggregationInput = {
    id?: SortOrder
    matchId?: SortOrder
    actorId?: SortOrder
    idempotencyKey?: SortOrder
    turn?: SortOrder
    action?: SortOrder
    resultState?: SortOrder
    createdAt?: SortOrder
    _count?: GameMoveCountOrderByAggregateInput
    _avg?: GameMoveAvgOrderByAggregateInput
    _max?: GameMoveMaxOrderByAggregateInput
    _min?: GameMoveMinOrderByAggregateInput
    _sum?: GameMoveSumOrderByAggregateInput
  }

  export type GameMoveScalarWhereWithAggregatesInput = {
    AND?: GameMoveScalarWhereWithAggregatesInput | GameMoveScalarWhereWithAggregatesInput[]
    OR?: GameMoveScalarWhereWithAggregatesInput[]
    NOT?: GameMoveScalarWhereWithAggregatesInput | GameMoveScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"GameMove"> | string
    matchId?: UuidWithAggregatesFilter<"GameMove"> | string
    actorId?: UuidWithAggregatesFilter<"GameMove"> | string
    idempotencyKey?: UuidWithAggregatesFilter<"GameMove"> | string
    turn?: IntWithAggregatesFilter<"GameMove"> | number
    action?: JsonWithAggregatesFilter<"GameMove">
    resultState?: JsonWithAggregatesFilter<"GameMove">
    createdAt?: DateTimeWithAggregatesFilter<"GameMove"> | Date | string
  }

  export type PlayerRatingWhereInput = {
    AND?: PlayerRatingWhereInput | PlayerRatingWhereInput[]
    OR?: PlayerRatingWhereInput[]
    NOT?: PlayerRatingWhereInput | PlayerRatingWhereInput[]
    userId?: UuidFilter<"PlayerRating"> | string
    kind?: StringFilter<"PlayerRating"> | string
    elo?: IntFilter<"PlayerRating"> | number
    wins?: IntFilter<"PlayerRating"> | number
    losses?: IntFilter<"PlayerRating"> | number
    draws?: IntFilter<"PlayerRating"> | number
    gamesPlayed?: IntFilter<"PlayerRating"> | number
    updatedAt?: DateTimeFilter<"PlayerRating"> | Date | string
  }

  export type PlayerRatingOrderByWithRelationInput = {
    userId?: SortOrder
    kind?: SortOrder
    elo?: SortOrder
    wins?: SortOrder
    losses?: SortOrder
    draws?: SortOrder
    gamesPlayed?: SortOrder
    updatedAt?: SortOrder
  }

  export type PlayerRatingWhereUniqueInput = Prisma.AtLeast<{
    userId_kind?: PlayerRatingUserIdKindCompoundUniqueInput
    AND?: PlayerRatingWhereInput | PlayerRatingWhereInput[]
    OR?: PlayerRatingWhereInput[]
    NOT?: PlayerRatingWhereInput | PlayerRatingWhereInput[]
    userId?: UuidFilter<"PlayerRating"> | string
    kind?: StringFilter<"PlayerRating"> | string
    elo?: IntFilter<"PlayerRating"> | number
    wins?: IntFilter<"PlayerRating"> | number
    losses?: IntFilter<"PlayerRating"> | number
    draws?: IntFilter<"PlayerRating"> | number
    gamesPlayed?: IntFilter<"PlayerRating"> | number
    updatedAt?: DateTimeFilter<"PlayerRating"> | Date | string
  }, "userId_kind">

  export type PlayerRatingOrderByWithAggregationInput = {
    userId?: SortOrder
    kind?: SortOrder
    elo?: SortOrder
    wins?: SortOrder
    losses?: SortOrder
    draws?: SortOrder
    gamesPlayed?: SortOrder
    updatedAt?: SortOrder
    _count?: PlayerRatingCountOrderByAggregateInput
    _avg?: PlayerRatingAvgOrderByAggregateInput
    _max?: PlayerRatingMaxOrderByAggregateInput
    _min?: PlayerRatingMinOrderByAggregateInput
    _sum?: PlayerRatingSumOrderByAggregateInput
  }

  export type PlayerRatingScalarWhereWithAggregatesInput = {
    AND?: PlayerRatingScalarWhereWithAggregatesInput | PlayerRatingScalarWhereWithAggregatesInput[]
    OR?: PlayerRatingScalarWhereWithAggregatesInput[]
    NOT?: PlayerRatingScalarWhereWithAggregatesInput | PlayerRatingScalarWhereWithAggregatesInput[]
    userId?: UuidWithAggregatesFilter<"PlayerRating"> | string
    kind?: StringWithAggregatesFilter<"PlayerRating"> | string
    elo?: IntWithAggregatesFilter<"PlayerRating"> | number
    wins?: IntWithAggregatesFilter<"PlayerRating"> | number
    losses?: IntWithAggregatesFilter<"PlayerRating"> | number
    draws?: IntWithAggregatesFilter<"PlayerRating"> | number
    gamesPlayed?: IntWithAggregatesFilter<"PlayerRating"> | number
    updatedAt?: DateTimeWithAggregatesFilter<"PlayerRating"> | Date | string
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

  export type GameOperationWhereInput = {
    AND?: GameOperationWhereInput | GameOperationWhereInput[]
    OR?: GameOperationWhereInput[]
    NOT?: GameOperationWhereInput | GameOperationWhereInput[]
    id?: UuidFilter<"GameOperation"> | string
    userId?: UuidFilter<"GameOperation"> | string
    idempotencyKey?: UuidFilter<"GameOperation"> | string
    matchId?: UuidFilter<"GameOperation"> | string
    action?: StringFilter<"GameOperation"> | string
    createdAt?: DateTimeFilter<"GameOperation"> | Date | string
  }

  export type GameOperationOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    matchId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type GameOperationWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    userId_idempotencyKey?: GameOperationUserIdIdempotencyKeyCompoundUniqueInput
    AND?: GameOperationWhereInput | GameOperationWhereInput[]
    OR?: GameOperationWhereInput[]
    NOT?: GameOperationWhereInput | GameOperationWhereInput[]
    userId?: UuidFilter<"GameOperation"> | string
    idempotencyKey?: UuidFilter<"GameOperation"> | string
    matchId?: UuidFilter<"GameOperation"> | string
    action?: StringFilter<"GameOperation"> | string
    createdAt?: DateTimeFilter<"GameOperation"> | Date | string
  }, "id" | "userId_idempotencyKey">

  export type GameOperationOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    matchId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
    _count?: GameOperationCountOrderByAggregateInput
    _max?: GameOperationMaxOrderByAggregateInput
    _min?: GameOperationMinOrderByAggregateInput
  }

  export type GameOperationScalarWhereWithAggregatesInput = {
    AND?: GameOperationScalarWhereWithAggregatesInput | GameOperationScalarWhereWithAggregatesInput[]
    OR?: GameOperationScalarWhereWithAggregatesInput[]
    NOT?: GameOperationScalarWhereWithAggregatesInput | GameOperationScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"GameOperation"> | string
    userId?: UuidWithAggregatesFilter<"GameOperation"> | string
    idempotencyKey?: UuidWithAggregatesFilter<"GameOperation"> | string
    matchId?: UuidWithAggregatesFilter<"GameOperation"> | string
    action?: StringWithAggregatesFilter<"GameOperation"> | string
    createdAt?: DateTimeWithAggregatesFilter<"GameOperation"> | Date | string
  }

  export type PlayRunSessionWhereInput = {
    AND?: PlayRunSessionWhereInput | PlayRunSessionWhereInput[]
    OR?: PlayRunSessionWhereInput[]
    NOT?: PlayRunSessionWhereInput | PlayRunSessionWhereInput[]
    id?: UuidFilter<"PlayRunSession"> | string
    userId?: UuidFilter<"PlayRunSession"> | string
    gameKey?: StringFilter<"PlayRunSession"> | string
    weekKey?: StringFilter<"PlayRunSession"> | string
    status?: StringFilter<"PlayRunSession"> | string
    score?: IntFilter<"PlayRunSession"> | number
    coins?: IntFilter<"PlayRunSession"> | number
    distance?: IntFilter<"PlayRunSession"> | number
    maxMultiplier?: IntFilter<"PlayRunSession"> | number
    durationMs?: IntFilter<"PlayRunSession"> | number
    idempotencyKey?: UuidNullableFilter<"PlayRunSession"> | string | null
    startedAt?: DateTimeFilter<"PlayRunSession"> | Date | string
    finishedAt?: DateTimeNullableFilter<"PlayRunSession"> | Date | string | null
  }

  export type PlayRunSessionOrderByWithRelationInput = {
    id?: SortOrder
    userId?: SortOrder
    gameKey?: SortOrder
    weekKey?: SortOrder
    status?: SortOrder
    score?: SortOrder
    coins?: SortOrder
    distance?: SortOrder
    maxMultiplier?: SortOrder
    durationMs?: SortOrder
    idempotencyKey?: SortOrderInput | SortOrder
    startedAt?: SortOrder
    finishedAt?: SortOrderInput | SortOrder
  }

  export type PlayRunSessionWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    userId_idempotencyKey?: PlayRunSessionUserIdIdempotencyKeyCompoundUniqueInput
    AND?: PlayRunSessionWhereInput | PlayRunSessionWhereInput[]
    OR?: PlayRunSessionWhereInput[]
    NOT?: PlayRunSessionWhereInput | PlayRunSessionWhereInput[]
    userId?: UuidFilter<"PlayRunSession"> | string
    gameKey?: StringFilter<"PlayRunSession"> | string
    weekKey?: StringFilter<"PlayRunSession"> | string
    status?: StringFilter<"PlayRunSession"> | string
    score?: IntFilter<"PlayRunSession"> | number
    coins?: IntFilter<"PlayRunSession"> | number
    distance?: IntFilter<"PlayRunSession"> | number
    maxMultiplier?: IntFilter<"PlayRunSession"> | number
    durationMs?: IntFilter<"PlayRunSession"> | number
    idempotencyKey?: UuidNullableFilter<"PlayRunSession"> | string | null
    startedAt?: DateTimeFilter<"PlayRunSession"> | Date | string
    finishedAt?: DateTimeNullableFilter<"PlayRunSession"> | Date | string | null
  }, "id" | "userId_idempotencyKey">

  export type PlayRunSessionOrderByWithAggregationInput = {
    id?: SortOrder
    userId?: SortOrder
    gameKey?: SortOrder
    weekKey?: SortOrder
    status?: SortOrder
    score?: SortOrder
    coins?: SortOrder
    distance?: SortOrder
    maxMultiplier?: SortOrder
    durationMs?: SortOrder
    idempotencyKey?: SortOrderInput | SortOrder
    startedAt?: SortOrder
    finishedAt?: SortOrderInput | SortOrder
    _count?: PlayRunSessionCountOrderByAggregateInput
    _avg?: PlayRunSessionAvgOrderByAggregateInput
    _max?: PlayRunSessionMaxOrderByAggregateInput
    _min?: PlayRunSessionMinOrderByAggregateInput
    _sum?: PlayRunSessionSumOrderByAggregateInput
  }

  export type PlayRunSessionScalarWhereWithAggregatesInput = {
    AND?: PlayRunSessionScalarWhereWithAggregatesInput | PlayRunSessionScalarWhereWithAggregatesInput[]
    OR?: PlayRunSessionScalarWhereWithAggregatesInput[]
    NOT?: PlayRunSessionScalarWhereWithAggregatesInput | PlayRunSessionScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"PlayRunSession"> | string
    userId?: UuidWithAggregatesFilter<"PlayRunSession"> | string
    gameKey?: StringWithAggregatesFilter<"PlayRunSession"> | string
    weekKey?: StringWithAggregatesFilter<"PlayRunSession"> | string
    status?: StringWithAggregatesFilter<"PlayRunSession"> | string
    score?: IntWithAggregatesFilter<"PlayRunSession"> | number
    coins?: IntWithAggregatesFilter<"PlayRunSession"> | number
    distance?: IntWithAggregatesFilter<"PlayRunSession"> | number
    maxMultiplier?: IntWithAggregatesFilter<"PlayRunSession"> | number
    durationMs?: IntWithAggregatesFilter<"PlayRunSession"> | number
    idempotencyKey?: UuidNullableWithAggregatesFilter<"PlayRunSession"> | string | null
    startedAt?: DateTimeWithAggregatesFilter<"PlayRunSession"> | Date | string
    finishedAt?: DateTimeNullableWithAggregatesFilter<"PlayRunSession"> | Date | string | null
  }

  export type PlayWeeklyStandingWhereInput = {
    AND?: PlayWeeklyStandingWhereInput | PlayWeeklyStandingWhereInput[]
    OR?: PlayWeeklyStandingWhereInput[]
    NOT?: PlayWeeklyStandingWhereInput | PlayWeeklyStandingWhereInput[]
    weekKey?: StringFilter<"PlayWeeklyStanding"> | string
    gameKey?: StringFilter<"PlayWeeklyStanding"> | string
    userId?: UuidFilter<"PlayWeeklyStanding"> | string
    bestScore?: IntFilter<"PlayWeeklyStanding"> | number
    totalScore?: IntFilter<"PlayWeeklyStanding"> | number
    totalCoins?: IntFilter<"PlayWeeklyStanding"> | number
    runsCount?: IntFilter<"PlayWeeklyStanding"> | number
    username?: StringNullableFilter<"PlayWeeklyStanding"> | string | null
    displayName?: StringNullableFilter<"PlayWeeklyStanding"> | string | null
    avatarUrl?: StringNullableFilter<"PlayWeeklyStanding"> | string | null
    updatedAt?: DateTimeFilter<"PlayWeeklyStanding"> | Date | string
  }

  export type PlayWeeklyStandingOrderByWithRelationInput = {
    weekKey?: SortOrder
    gameKey?: SortOrder
    userId?: SortOrder
    bestScore?: SortOrder
    totalScore?: SortOrder
    totalCoins?: SortOrder
    runsCount?: SortOrder
    username?: SortOrderInput | SortOrder
    displayName?: SortOrderInput | SortOrder
    avatarUrl?: SortOrderInput | SortOrder
    updatedAt?: SortOrder
  }

  export type PlayWeeklyStandingWhereUniqueInput = Prisma.AtLeast<{
    weekKey_gameKey_userId?: PlayWeeklyStandingWeekKeyGameKeyUserIdCompoundUniqueInput
    AND?: PlayWeeklyStandingWhereInput | PlayWeeklyStandingWhereInput[]
    OR?: PlayWeeklyStandingWhereInput[]
    NOT?: PlayWeeklyStandingWhereInput | PlayWeeklyStandingWhereInput[]
    weekKey?: StringFilter<"PlayWeeklyStanding"> | string
    gameKey?: StringFilter<"PlayWeeklyStanding"> | string
    userId?: UuidFilter<"PlayWeeklyStanding"> | string
    bestScore?: IntFilter<"PlayWeeklyStanding"> | number
    totalScore?: IntFilter<"PlayWeeklyStanding"> | number
    totalCoins?: IntFilter<"PlayWeeklyStanding"> | number
    runsCount?: IntFilter<"PlayWeeklyStanding"> | number
    username?: StringNullableFilter<"PlayWeeklyStanding"> | string | null
    displayName?: StringNullableFilter<"PlayWeeklyStanding"> | string | null
    avatarUrl?: StringNullableFilter<"PlayWeeklyStanding"> | string | null
    updatedAt?: DateTimeFilter<"PlayWeeklyStanding"> | Date | string
  }, "weekKey_gameKey_userId">

  export type PlayWeeklyStandingOrderByWithAggregationInput = {
    weekKey?: SortOrder
    gameKey?: SortOrder
    userId?: SortOrder
    bestScore?: SortOrder
    totalScore?: SortOrder
    totalCoins?: SortOrder
    runsCount?: SortOrder
    username?: SortOrderInput | SortOrder
    displayName?: SortOrderInput | SortOrder
    avatarUrl?: SortOrderInput | SortOrder
    updatedAt?: SortOrder
    _count?: PlayWeeklyStandingCountOrderByAggregateInput
    _avg?: PlayWeeklyStandingAvgOrderByAggregateInput
    _max?: PlayWeeklyStandingMaxOrderByAggregateInput
    _min?: PlayWeeklyStandingMinOrderByAggregateInput
    _sum?: PlayWeeklyStandingSumOrderByAggregateInput
  }

  export type PlayWeeklyStandingScalarWhereWithAggregatesInput = {
    AND?: PlayWeeklyStandingScalarWhereWithAggregatesInput | PlayWeeklyStandingScalarWhereWithAggregatesInput[]
    OR?: PlayWeeklyStandingScalarWhereWithAggregatesInput[]
    NOT?: PlayWeeklyStandingScalarWhereWithAggregatesInput | PlayWeeklyStandingScalarWhereWithAggregatesInput[]
    weekKey?: StringWithAggregatesFilter<"PlayWeeklyStanding"> | string
    gameKey?: StringWithAggregatesFilter<"PlayWeeklyStanding"> | string
    userId?: UuidWithAggregatesFilter<"PlayWeeklyStanding"> | string
    bestScore?: IntWithAggregatesFilter<"PlayWeeklyStanding"> | number
    totalScore?: IntWithAggregatesFilter<"PlayWeeklyStanding"> | number
    totalCoins?: IntWithAggregatesFilter<"PlayWeeklyStanding"> | number
    runsCount?: IntWithAggregatesFilter<"PlayWeeklyStanding"> | number
    username?: StringNullableWithAggregatesFilter<"PlayWeeklyStanding"> | string | null
    displayName?: StringNullableWithAggregatesFilter<"PlayWeeklyStanding"> | string | null
    avatarUrl?: StringNullableWithAggregatesFilter<"PlayWeeklyStanding"> | string | null
    updatedAt?: DateTimeWithAggregatesFilter<"PlayWeeklyStanding"> | Date | string
  }

  export type PlayRoomWhereInput = {
    AND?: PlayRoomWhereInput | PlayRoomWhereInput[]
    OR?: PlayRoomWhereInput[]
    NOT?: PlayRoomWhereInput | PlayRoomWhereInput[]
    id?: UuidFilter<"PlayRoom"> | string
    code?: StringFilter<"PlayRoom"> | string
    realm?: StringFilter<"PlayRoom"> | string
    gameKey?: StringFilter<"PlayRoom"> | string
    hostUserId?: UuidFilter<"PlayRoom"> | string
    guestUserId?: UuidNullableFilter<"PlayRoom"> | string | null
    status?: StringFilter<"PlayRoom"> | string
    state?: JsonFilter<"PlayRoom">
    createdAt?: DateTimeFilter<"PlayRoom"> | Date | string
    updatedAt?: DateTimeFilter<"PlayRoom"> | Date | string
    invites?: PlayInviteListRelationFilter
  }

  export type PlayRoomOrderByWithRelationInput = {
    id?: SortOrder
    code?: SortOrder
    realm?: SortOrder
    gameKey?: SortOrder
    hostUserId?: SortOrder
    guestUserId?: SortOrderInput | SortOrder
    status?: SortOrder
    state?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    invites?: PlayInviteOrderByRelationAggregateInput
  }

  export type PlayRoomWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    code?: string
    AND?: PlayRoomWhereInput | PlayRoomWhereInput[]
    OR?: PlayRoomWhereInput[]
    NOT?: PlayRoomWhereInput | PlayRoomWhereInput[]
    realm?: StringFilter<"PlayRoom"> | string
    gameKey?: StringFilter<"PlayRoom"> | string
    hostUserId?: UuidFilter<"PlayRoom"> | string
    guestUserId?: UuidNullableFilter<"PlayRoom"> | string | null
    status?: StringFilter<"PlayRoom"> | string
    state?: JsonFilter<"PlayRoom">
    createdAt?: DateTimeFilter<"PlayRoom"> | Date | string
    updatedAt?: DateTimeFilter<"PlayRoom"> | Date | string
    invites?: PlayInviteListRelationFilter
  }, "id" | "code">

  export type PlayRoomOrderByWithAggregationInput = {
    id?: SortOrder
    code?: SortOrder
    realm?: SortOrder
    gameKey?: SortOrder
    hostUserId?: SortOrder
    guestUserId?: SortOrderInput | SortOrder
    status?: SortOrder
    state?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
    _count?: PlayRoomCountOrderByAggregateInput
    _max?: PlayRoomMaxOrderByAggregateInput
    _min?: PlayRoomMinOrderByAggregateInput
  }

  export type PlayRoomScalarWhereWithAggregatesInput = {
    AND?: PlayRoomScalarWhereWithAggregatesInput | PlayRoomScalarWhereWithAggregatesInput[]
    OR?: PlayRoomScalarWhereWithAggregatesInput[]
    NOT?: PlayRoomScalarWhereWithAggregatesInput | PlayRoomScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"PlayRoom"> | string
    code?: StringWithAggregatesFilter<"PlayRoom"> | string
    realm?: StringWithAggregatesFilter<"PlayRoom"> | string
    gameKey?: StringWithAggregatesFilter<"PlayRoom"> | string
    hostUserId?: UuidWithAggregatesFilter<"PlayRoom"> | string
    guestUserId?: UuidNullableWithAggregatesFilter<"PlayRoom"> | string | null
    status?: StringWithAggregatesFilter<"PlayRoom"> | string
    state?: JsonWithAggregatesFilter<"PlayRoom">
    createdAt?: DateTimeWithAggregatesFilter<"PlayRoom"> | Date | string
    updatedAt?: DateTimeWithAggregatesFilter<"PlayRoom"> | Date | string
  }

  export type PlayInviteWhereInput = {
    AND?: PlayInviteWhereInput | PlayInviteWhereInput[]
    OR?: PlayInviteWhereInput[]
    NOT?: PlayInviteWhereInput | PlayInviteWhereInput[]
    id?: UuidFilter<"PlayInvite"> | string
    roomId?: UuidFilter<"PlayInvite"> | string
    fromUserId?: UuidFilter<"PlayInvite"> | string
    fromUsername?: StringNullableFilter<"PlayInvite"> | string | null
    toUserId?: UuidFilter<"PlayInvite"> | string
    realm?: StringFilter<"PlayInvite"> | string
    gameKey?: StringFilter<"PlayInvite"> | string
    status?: StringFilter<"PlayInvite"> | string
    createdAt?: DateTimeFilter<"PlayInvite"> | Date | string
    room?: XOR<PlayRoomScalarRelationFilter, PlayRoomWhereInput>
  }

  export type PlayInviteOrderByWithRelationInput = {
    id?: SortOrder
    roomId?: SortOrder
    fromUserId?: SortOrder
    fromUsername?: SortOrderInput | SortOrder
    toUserId?: SortOrder
    realm?: SortOrder
    gameKey?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
    room?: PlayRoomOrderByWithRelationInput
  }

  export type PlayInviteWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: PlayInviteWhereInput | PlayInviteWhereInput[]
    OR?: PlayInviteWhereInput[]
    NOT?: PlayInviteWhereInput | PlayInviteWhereInput[]
    roomId?: UuidFilter<"PlayInvite"> | string
    fromUserId?: UuidFilter<"PlayInvite"> | string
    fromUsername?: StringNullableFilter<"PlayInvite"> | string | null
    toUserId?: UuidFilter<"PlayInvite"> | string
    realm?: StringFilter<"PlayInvite"> | string
    gameKey?: StringFilter<"PlayInvite"> | string
    status?: StringFilter<"PlayInvite"> | string
    createdAt?: DateTimeFilter<"PlayInvite"> | Date | string
    room?: XOR<PlayRoomScalarRelationFilter, PlayRoomWhereInput>
  }, "id">

  export type PlayInviteOrderByWithAggregationInput = {
    id?: SortOrder
    roomId?: SortOrder
    fromUserId?: SortOrder
    fromUsername?: SortOrderInput | SortOrder
    toUserId?: SortOrder
    realm?: SortOrder
    gameKey?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
    _count?: PlayInviteCountOrderByAggregateInput
    _max?: PlayInviteMaxOrderByAggregateInput
    _min?: PlayInviteMinOrderByAggregateInput
  }

  export type PlayInviteScalarWhereWithAggregatesInput = {
    AND?: PlayInviteScalarWhereWithAggregatesInput | PlayInviteScalarWhereWithAggregatesInput[]
    OR?: PlayInviteScalarWhereWithAggregatesInput[]
    NOT?: PlayInviteScalarWhereWithAggregatesInput | PlayInviteScalarWhereWithAggregatesInput[]
    id?: UuidWithAggregatesFilter<"PlayInvite"> | string
    roomId?: UuidWithAggregatesFilter<"PlayInvite"> | string
    fromUserId?: UuidWithAggregatesFilter<"PlayInvite"> | string
    fromUsername?: StringNullableWithAggregatesFilter<"PlayInvite"> | string | null
    toUserId?: UuidWithAggregatesFilter<"PlayInvite"> | string
    realm?: StringWithAggregatesFilter<"PlayInvite"> | string
    gameKey?: StringWithAggregatesFilter<"PlayInvite"> | string
    status?: StringWithAggregatesFilter<"PlayInvite"> | string
    createdAt?: DateTimeWithAggregatesFilter<"PlayInvite"> | Date | string
  }

  export type GameMatchCreateInput = {
    id?: string
    kind: string
    mode: string
    status?: string
    creatorId: string
    winnerId?: string | null
    rematchOfId?: string | null
    turn?: number
    eloDelta?: number
    state: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
    players?: GameParticipantCreateNestedManyWithoutMatchInput
    moves?: GameMoveCreateNestedManyWithoutMatchInput
  }

  export type GameMatchUncheckedCreateInput = {
    id?: string
    kind: string
    mode: string
    status?: string
    creatorId: string
    winnerId?: string | null
    rematchOfId?: string | null
    turn?: number
    eloDelta?: number
    state: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
    players?: GameParticipantUncheckedCreateNestedManyWithoutMatchInput
    moves?: GameMoveUncheckedCreateNestedManyWithoutMatchInput
  }

  export type GameMatchUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    winnerId?: NullableStringFieldUpdateOperationsInput | string | null
    rematchOfId?: NullableStringFieldUpdateOperationsInput | string | null
    turn?: IntFieldUpdateOperationsInput | number
    eloDelta?: IntFieldUpdateOperationsInput | number
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    players?: GameParticipantUpdateManyWithoutMatchNestedInput
    moves?: GameMoveUpdateManyWithoutMatchNestedInput
  }

  export type GameMatchUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    winnerId?: NullableStringFieldUpdateOperationsInput | string | null
    rematchOfId?: NullableStringFieldUpdateOperationsInput | string | null
    turn?: IntFieldUpdateOperationsInput | number
    eloDelta?: IntFieldUpdateOperationsInput | number
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    players?: GameParticipantUncheckedUpdateManyWithoutMatchNestedInput
    moves?: GameMoveUncheckedUpdateManyWithoutMatchNestedInput
  }

  export type GameMatchCreateManyInput = {
    id?: string
    kind: string
    mode: string
    status?: string
    creatorId: string
    winnerId?: string | null
    rematchOfId?: string | null
    turn?: number
    eloDelta?: number
    state: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type GameMatchUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    winnerId?: NullableStringFieldUpdateOperationsInput | string | null
    rematchOfId?: NullableStringFieldUpdateOperationsInput | string | null
    turn?: IntFieldUpdateOperationsInput | number
    eloDelta?: IntFieldUpdateOperationsInput | number
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameMatchUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    winnerId?: NullableStringFieldUpdateOperationsInput | string | null
    rematchOfId?: NullableStringFieldUpdateOperationsInput | string | null
    turn?: IntFieldUpdateOperationsInput | number
    eloDelta?: IntFieldUpdateOperationsInput | number
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameParticipantCreateInput = {
    userId: string
    role?: string
    seat?: number
    joinedAt?: Date | string
    match: GameMatchCreateNestedOneWithoutPlayersInput
  }

  export type GameParticipantUncheckedCreateInput = {
    matchId: string
    userId: string
    role?: string
    seat?: number
    joinedAt?: Date | string
  }

  export type GameParticipantUpdateInput = {
    userId?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    seat?: IntFieldUpdateOperationsInput | number
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    match?: GameMatchUpdateOneRequiredWithoutPlayersNestedInput
  }

  export type GameParticipantUncheckedUpdateInput = {
    matchId?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    seat?: IntFieldUpdateOperationsInput | number
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameParticipantCreateManyInput = {
    matchId: string
    userId: string
    role?: string
    seat?: number
    joinedAt?: Date | string
  }

  export type GameParticipantUpdateManyMutationInput = {
    userId?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    seat?: IntFieldUpdateOperationsInput | number
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameParticipantUncheckedUpdateManyInput = {
    matchId?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    seat?: IntFieldUpdateOperationsInput | number
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameMoveCreateInput = {
    id?: string
    actorId: string
    idempotencyKey: string
    turn: number
    action: JsonNullValueInput | InputJsonValue
    resultState: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    match: GameMatchCreateNestedOneWithoutMovesInput
  }

  export type GameMoveUncheckedCreateInput = {
    id?: string
    matchId: string
    actorId: string
    idempotencyKey: string
    turn: number
    action: JsonNullValueInput | InputJsonValue
    resultState: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type GameMoveUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    actorId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    turn?: IntFieldUpdateOperationsInput | number
    action?: JsonNullValueInput | InputJsonValue
    resultState?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    match?: GameMatchUpdateOneRequiredWithoutMovesNestedInput
  }

  export type GameMoveUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    matchId?: StringFieldUpdateOperationsInput | string
    actorId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    turn?: IntFieldUpdateOperationsInput | number
    action?: JsonNullValueInput | InputJsonValue
    resultState?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameMoveCreateManyInput = {
    id?: string
    matchId: string
    actorId: string
    idempotencyKey: string
    turn: number
    action: JsonNullValueInput | InputJsonValue
    resultState: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type GameMoveUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    actorId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    turn?: IntFieldUpdateOperationsInput | number
    action?: JsonNullValueInput | InputJsonValue
    resultState?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameMoveUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    matchId?: StringFieldUpdateOperationsInput | string
    actorId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    turn?: IntFieldUpdateOperationsInput | number
    action?: JsonNullValueInput | InputJsonValue
    resultState?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayerRatingCreateInput = {
    userId: string
    kind: string
    elo?: number
    wins?: number
    losses?: number
    draws?: number
    gamesPlayed?: number
    updatedAt?: Date | string
  }

  export type PlayerRatingUncheckedCreateInput = {
    userId: string
    kind: string
    elo?: number
    wins?: number
    losses?: number
    draws?: number
    gamesPlayed?: number
    updatedAt?: Date | string
  }

  export type PlayerRatingUpdateInput = {
    userId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    elo?: IntFieldUpdateOperationsInput | number
    wins?: IntFieldUpdateOperationsInput | number
    losses?: IntFieldUpdateOperationsInput | number
    draws?: IntFieldUpdateOperationsInput | number
    gamesPlayed?: IntFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayerRatingUncheckedUpdateInput = {
    userId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    elo?: IntFieldUpdateOperationsInput | number
    wins?: IntFieldUpdateOperationsInput | number
    losses?: IntFieldUpdateOperationsInput | number
    draws?: IntFieldUpdateOperationsInput | number
    gamesPlayed?: IntFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayerRatingCreateManyInput = {
    userId: string
    kind: string
    elo?: number
    wins?: number
    losses?: number
    draws?: number
    gamesPlayed?: number
    updatedAt?: Date | string
  }

  export type PlayerRatingUpdateManyMutationInput = {
    userId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    elo?: IntFieldUpdateOperationsInput | number
    wins?: IntFieldUpdateOperationsInput | number
    losses?: IntFieldUpdateOperationsInput | number
    draws?: IntFieldUpdateOperationsInput | number
    gamesPlayed?: IntFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayerRatingUncheckedUpdateManyInput = {
    userId?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    elo?: IntFieldUpdateOperationsInput | number
    wins?: IntFieldUpdateOperationsInput | number
    losses?: IntFieldUpdateOperationsInput | number
    draws?: IntFieldUpdateOperationsInput | number
    gamesPlayed?: IntFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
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

  export type GameOperationCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    matchId: string
    action: string
    createdAt?: Date | string
  }

  export type GameOperationUncheckedCreateInput = {
    id?: string
    userId: string
    idempotencyKey: string
    matchId: string
    action: string
    createdAt?: Date | string
  }

  export type GameOperationUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    matchId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameOperationUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    matchId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameOperationCreateManyInput = {
    id?: string
    userId: string
    idempotencyKey: string
    matchId: string
    action: string
    createdAt?: Date | string
  }

  export type GameOperationUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    matchId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameOperationUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    matchId?: StringFieldUpdateOperationsInput | string
    action?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayRunSessionCreateInput = {
    id?: string
    userId: string
    gameKey: string
    weekKey: string
    status?: string
    score?: number
    coins?: number
    distance?: number
    maxMultiplier?: number
    durationMs?: number
    idempotencyKey?: string | null
    startedAt?: Date | string
    finishedAt?: Date | string | null
  }

  export type PlayRunSessionUncheckedCreateInput = {
    id?: string
    userId: string
    gameKey: string
    weekKey: string
    status?: string
    score?: number
    coins?: number
    distance?: number
    maxMultiplier?: number
    durationMs?: number
    idempotencyKey?: string | null
    startedAt?: Date | string
    finishedAt?: Date | string | null
  }

  export type PlayRunSessionUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    weekKey?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    score?: IntFieldUpdateOperationsInput | number
    coins?: IntFieldUpdateOperationsInput | number
    distance?: IntFieldUpdateOperationsInput | number
    maxMultiplier?: IntFieldUpdateOperationsInput | number
    durationMs?: IntFieldUpdateOperationsInput | number
    idempotencyKey?: NullableStringFieldUpdateOperationsInput | string | null
    startedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    finishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type PlayRunSessionUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    weekKey?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    score?: IntFieldUpdateOperationsInput | number
    coins?: IntFieldUpdateOperationsInput | number
    distance?: IntFieldUpdateOperationsInput | number
    maxMultiplier?: IntFieldUpdateOperationsInput | number
    durationMs?: IntFieldUpdateOperationsInput | number
    idempotencyKey?: NullableStringFieldUpdateOperationsInput | string | null
    startedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    finishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type PlayRunSessionCreateManyInput = {
    id?: string
    userId: string
    gameKey: string
    weekKey: string
    status?: string
    score?: number
    coins?: number
    distance?: number
    maxMultiplier?: number
    durationMs?: number
    idempotencyKey?: string | null
    startedAt?: Date | string
    finishedAt?: Date | string | null
  }

  export type PlayRunSessionUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    weekKey?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    score?: IntFieldUpdateOperationsInput | number
    coins?: IntFieldUpdateOperationsInput | number
    distance?: IntFieldUpdateOperationsInput | number
    maxMultiplier?: IntFieldUpdateOperationsInput | number
    durationMs?: IntFieldUpdateOperationsInput | number
    idempotencyKey?: NullableStringFieldUpdateOperationsInput | string | null
    startedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    finishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type PlayRunSessionUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    weekKey?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    score?: IntFieldUpdateOperationsInput | number
    coins?: IntFieldUpdateOperationsInput | number
    distance?: IntFieldUpdateOperationsInput | number
    maxMultiplier?: IntFieldUpdateOperationsInput | number
    durationMs?: IntFieldUpdateOperationsInput | number
    idempotencyKey?: NullableStringFieldUpdateOperationsInput | string | null
    startedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    finishedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type PlayWeeklyStandingCreateInput = {
    weekKey: string
    gameKey: string
    userId: string
    bestScore?: number
    totalScore?: number
    totalCoins?: number
    runsCount?: number
    username?: string | null
    displayName?: string | null
    avatarUrl?: string | null
    updatedAt?: Date | string
  }

  export type PlayWeeklyStandingUncheckedCreateInput = {
    weekKey: string
    gameKey: string
    userId: string
    bestScore?: number
    totalScore?: number
    totalCoins?: number
    runsCount?: number
    username?: string | null
    displayName?: string | null
    avatarUrl?: string | null
    updatedAt?: Date | string
  }

  export type PlayWeeklyStandingUpdateInput = {
    weekKey?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    bestScore?: IntFieldUpdateOperationsInput | number
    totalScore?: IntFieldUpdateOperationsInput | number
    totalCoins?: IntFieldUpdateOperationsInput | number
    runsCount?: IntFieldUpdateOperationsInput | number
    username?: NullableStringFieldUpdateOperationsInput | string | null
    displayName?: NullableStringFieldUpdateOperationsInput | string | null
    avatarUrl?: NullableStringFieldUpdateOperationsInput | string | null
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayWeeklyStandingUncheckedUpdateInput = {
    weekKey?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    bestScore?: IntFieldUpdateOperationsInput | number
    totalScore?: IntFieldUpdateOperationsInput | number
    totalCoins?: IntFieldUpdateOperationsInput | number
    runsCount?: IntFieldUpdateOperationsInput | number
    username?: NullableStringFieldUpdateOperationsInput | string | null
    displayName?: NullableStringFieldUpdateOperationsInput | string | null
    avatarUrl?: NullableStringFieldUpdateOperationsInput | string | null
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayWeeklyStandingCreateManyInput = {
    weekKey: string
    gameKey: string
    userId: string
    bestScore?: number
    totalScore?: number
    totalCoins?: number
    runsCount?: number
    username?: string | null
    displayName?: string | null
    avatarUrl?: string | null
    updatedAt?: Date | string
  }

  export type PlayWeeklyStandingUpdateManyMutationInput = {
    weekKey?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    bestScore?: IntFieldUpdateOperationsInput | number
    totalScore?: IntFieldUpdateOperationsInput | number
    totalCoins?: IntFieldUpdateOperationsInput | number
    runsCount?: IntFieldUpdateOperationsInput | number
    username?: NullableStringFieldUpdateOperationsInput | string | null
    displayName?: NullableStringFieldUpdateOperationsInput | string | null
    avatarUrl?: NullableStringFieldUpdateOperationsInput | string | null
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayWeeklyStandingUncheckedUpdateManyInput = {
    weekKey?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    userId?: StringFieldUpdateOperationsInput | string
    bestScore?: IntFieldUpdateOperationsInput | number
    totalScore?: IntFieldUpdateOperationsInput | number
    totalCoins?: IntFieldUpdateOperationsInput | number
    runsCount?: IntFieldUpdateOperationsInput | number
    username?: NullableStringFieldUpdateOperationsInput | string | null
    displayName?: NullableStringFieldUpdateOperationsInput | string | null
    avatarUrl?: NullableStringFieldUpdateOperationsInput | string | null
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayRoomCreateInput = {
    id?: string
    code: string
    realm: string
    gameKey: string
    hostUserId: string
    guestUserId?: string | null
    status?: string
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
    invites?: PlayInviteCreateNestedManyWithoutRoomInput
  }

  export type PlayRoomUncheckedCreateInput = {
    id?: string
    code: string
    realm: string
    gameKey: string
    hostUserId: string
    guestUserId?: string | null
    status?: string
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
    invites?: PlayInviteUncheckedCreateNestedManyWithoutRoomInput
  }

  export type PlayRoomUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    realm?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    hostUserId?: StringFieldUpdateOperationsInput | string
    guestUserId?: NullableStringFieldUpdateOperationsInput | string | null
    status?: StringFieldUpdateOperationsInput | string
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    invites?: PlayInviteUpdateManyWithoutRoomNestedInput
  }

  export type PlayRoomUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    realm?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    hostUserId?: StringFieldUpdateOperationsInput | string
    guestUserId?: NullableStringFieldUpdateOperationsInput | string | null
    status?: StringFieldUpdateOperationsInput | string
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    invites?: PlayInviteUncheckedUpdateManyWithoutRoomNestedInput
  }

  export type PlayRoomCreateManyInput = {
    id?: string
    code: string
    realm: string
    gameKey: string
    hostUserId: string
    guestUserId?: string | null
    status?: string
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type PlayRoomUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    realm?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    hostUserId?: StringFieldUpdateOperationsInput | string
    guestUserId?: NullableStringFieldUpdateOperationsInput | string | null
    status?: StringFieldUpdateOperationsInput | string
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayRoomUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    realm?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    hostUserId?: StringFieldUpdateOperationsInput | string
    guestUserId?: NullableStringFieldUpdateOperationsInput | string | null
    status?: StringFieldUpdateOperationsInput | string
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayInviteCreateInput = {
    id?: string
    fromUserId: string
    fromUsername?: string | null
    toUserId: string
    realm: string
    gameKey: string
    status?: string
    createdAt?: Date | string
    room: PlayRoomCreateNestedOneWithoutInvitesInput
  }

  export type PlayInviteUncheckedCreateInput = {
    id?: string
    roomId: string
    fromUserId: string
    fromUsername?: string | null
    toUserId: string
    realm: string
    gameKey: string
    status?: string
    createdAt?: Date | string
  }

  export type PlayInviteUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    fromUserId?: StringFieldUpdateOperationsInput | string
    fromUsername?: NullableStringFieldUpdateOperationsInput | string | null
    toUserId?: StringFieldUpdateOperationsInput | string
    realm?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    room?: PlayRoomUpdateOneRequiredWithoutInvitesNestedInput
  }

  export type PlayInviteUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    roomId?: StringFieldUpdateOperationsInput | string
    fromUserId?: StringFieldUpdateOperationsInput | string
    fromUsername?: NullableStringFieldUpdateOperationsInput | string | null
    toUserId?: StringFieldUpdateOperationsInput | string
    realm?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayInviteCreateManyInput = {
    id?: string
    roomId: string
    fromUserId: string
    fromUsername?: string | null
    toUserId: string
    realm: string
    gameKey: string
    status?: string
    createdAt?: Date | string
  }

  export type PlayInviteUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    fromUserId?: StringFieldUpdateOperationsInput | string
    fromUsername?: NullableStringFieldUpdateOperationsInput | string | null
    toUserId?: StringFieldUpdateOperationsInput | string
    realm?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayInviteUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    roomId?: StringFieldUpdateOperationsInput | string
    fromUserId?: StringFieldUpdateOperationsInput | string
    fromUsername?: NullableStringFieldUpdateOperationsInput | string | null
    toUserId?: StringFieldUpdateOperationsInput | string
    realm?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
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

  export type GameParticipantListRelationFilter = {
    every?: GameParticipantWhereInput
    some?: GameParticipantWhereInput
    none?: GameParticipantWhereInput
  }

  export type GameMoveListRelationFilter = {
    every?: GameMoveWhereInput
    some?: GameMoveWhereInput
    none?: GameMoveWhereInput
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type GameParticipantOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type GameMoveOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type GameMatchCountOrderByAggregateInput = {
    id?: SortOrder
    kind?: SortOrder
    mode?: SortOrder
    status?: SortOrder
    creatorId?: SortOrder
    winnerId?: SortOrder
    rematchOfId?: SortOrder
    turn?: SortOrder
    eloDelta?: SortOrder
    state?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type GameMatchAvgOrderByAggregateInput = {
    turn?: SortOrder
    eloDelta?: SortOrder
  }

  export type GameMatchMaxOrderByAggregateInput = {
    id?: SortOrder
    kind?: SortOrder
    mode?: SortOrder
    status?: SortOrder
    creatorId?: SortOrder
    winnerId?: SortOrder
    rematchOfId?: SortOrder
    turn?: SortOrder
    eloDelta?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type GameMatchMinOrderByAggregateInput = {
    id?: SortOrder
    kind?: SortOrder
    mode?: SortOrder
    status?: SortOrder
    creatorId?: SortOrder
    winnerId?: SortOrder
    rematchOfId?: SortOrder
    turn?: SortOrder
    eloDelta?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type GameMatchSumOrderByAggregateInput = {
    turn?: SortOrder
    eloDelta?: SortOrder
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

  export type GameMatchScalarRelationFilter = {
    is?: GameMatchWhereInput
    isNot?: GameMatchWhereInput
  }

  export type GameParticipantMatchIdUserIdCompoundUniqueInput = {
    matchId: string
    userId: string
  }

  export type GameParticipantCountOrderByAggregateInput = {
    matchId?: SortOrder
    userId?: SortOrder
    role?: SortOrder
    seat?: SortOrder
    joinedAt?: SortOrder
  }

  export type GameParticipantAvgOrderByAggregateInput = {
    seat?: SortOrder
  }

  export type GameParticipantMaxOrderByAggregateInput = {
    matchId?: SortOrder
    userId?: SortOrder
    role?: SortOrder
    seat?: SortOrder
    joinedAt?: SortOrder
  }

  export type GameParticipantMinOrderByAggregateInput = {
    matchId?: SortOrder
    userId?: SortOrder
    role?: SortOrder
    seat?: SortOrder
    joinedAt?: SortOrder
  }

  export type GameParticipantSumOrderByAggregateInput = {
    seat?: SortOrder
  }

  export type GameMoveMatchIdIdempotencyKeyCompoundUniqueInput = {
    matchId: string
    idempotencyKey: string
  }

  export type GameMoveCountOrderByAggregateInput = {
    id?: SortOrder
    matchId?: SortOrder
    actorId?: SortOrder
    idempotencyKey?: SortOrder
    turn?: SortOrder
    action?: SortOrder
    resultState?: SortOrder
    createdAt?: SortOrder
  }

  export type GameMoveAvgOrderByAggregateInput = {
    turn?: SortOrder
  }

  export type GameMoveMaxOrderByAggregateInput = {
    id?: SortOrder
    matchId?: SortOrder
    actorId?: SortOrder
    idempotencyKey?: SortOrder
    turn?: SortOrder
    createdAt?: SortOrder
  }

  export type GameMoveMinOrderByAggregateInput = {
    id?: SortOrder
    matchId?: SortOrder
    actorId?: SortOrder
    idempotencyKey?: SortOrder
    turn?: SortOrder
    createdAt?: SortOrder
  }

  export type GameMoveSumOrderByAggregateInput = {
    turn?: SortOrder
  }

  export type PlayerRatingUserIdKindCompoundUniqueInput = {
    userId: string
    kind: string
  }

  export type PlayerRatingCountOrderByAggregateInput = {
    userId?: SortOrder
    kind?: SortOrder
    elo?: SortOrder
    wins?: SortOrder
    losses?: SortOrder
    draws?: SortOrder
    gamesPlayed?: SortOrder
    updatedAt?: SortOrder
  }

  export type PlayerRatingAvgOrderByAggregateInput = {
    elo?: SortOrder
    wins?: SortOrder
    losses?: SortOrder
    draws?: SortOrder
    gamesPlayed?: SortOrder
  }

  export type PlayerRatingMaxOrderByAggregateInput = {
    userId?: SortOrder
    kind?: SortOrder
    elo?: SortOrder
    wins?: SortOrder
    losses?: SortOrder
    draws?: SortOrder
    gamesPlayed?: SortOrder
    updatedAt?: SortOrder
  }

  export type PlayerRatingMinOrderByAggregateInput = {
    userId?: SortOrder
    kind?: SortOrder
    elo?: SortOrder
    wins?: SortOrder
    losses?: SortOrder
    draws?: SortOrder
    gamesPlayed?: SortOrder
    updatedAt?: SortOrder
  }

  export type PlayerRatingSumOrderByAggregateInput = {
    elo?: SortOrder
    wins?: SortOrder
    losses?: SortOrder
    draws?: SortOrder
    gamesPlayed?: SortOrder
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

  export type GameOperationUserIdIdempotencyKeyCompoundUniqueInput = {
    userId: string
    idempotencyKey: string
  }

  export type GameOperationCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    matchId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type GameOperationMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    matchId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type GameOperationMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    idempotencyKey?: SortOrder
    matchId?: SortOrder
    action?: SortOrder
    createdAt?: SortOrder
  }

  export type PlayRunSessionUserIdIdempotencyKeyCompoundUniqueInput = {
    userId: string
    idempotencyKey: string
  }

  export type PlayRunSessionCountOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    gameKey?: SortOrder
    weekKey?: SortOrder
    status?: SortOrder
    score?: SortOrder
    coins?: SortOrder
    distance?: SortOrder
    maxMultiplier?: SortOrder
    durationMs?: SortOrder
    idempotencyKey?: SortOrder
    startedAt?: SortOrder
    finishedAt?: SortOrder
  }

  export type PlayRunSessionAvgOrderByAggregateInput = {
    score?: SortOrder
    coins?: SortOrder
    distance?: SortOrder
    maxMultiplier?: SortOrder
    durationMs?: SortOrder
  }

  export type PlayRunSessionMaxOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    gameKey?: SortOrder
    weekKey?: SortOrder
    status?: SortOrder
    score?: SortOrder
    coins?: SortOrder
    distance?: SortOrder
    maxMultiplier?: SortOrder
    durationMs?: SortOrder
    idempotencyKey?: SortOrder
    startedAt?: SortOrder
    finishedAt?: SortOrder
  }

  export type PlayRunSessionMinOrderByAggregateInput = {
    id?: SortOrder
    userId?: SortOrder
    gameKey?: SortOrder
    weekKey?: SortOrder
    status?: SortOrder
    score?: SortOrder
    coins?: SortOrder
    distance?: SortOrder
    maxMultiplier?: SortOrder
    durationMs?: SortOrder
    idempotencyKey?: SortOrder
    startedAt?: SortOrder
    finishedAt?: SortOrder
  }

  export type PlayRunSessionSumOrderByAggregateInput = {
    score?: SortOrder
    coins?: SortOrder
    distance?: SortOrder
    maxMultiplier?: SortOrder
    durationMs?: SortOrder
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

  export type PlayWeeklyStandingWeekKeyGameKeyUserIdCompoundUniqueInput = {
    weekKey: string
    gameKey: string
    userId: string
  }

  export type PlayWeeklyStandingCountOrderByAggregateInput = {
    weekKey?: SortOrder
    gameKey?: SortOrder
    userId?: SortOrder
    bestScore?: SortOrder
    totalScore?: SortOrder
    totalCoins?: SortOrder
    runsCount?: SortOrder
    username?: SortOrder
    displayName?: SortOrder
    avatarUrl?: SortOrder
    updatedAt?: SortOrder
  }

  export type PlayWeeklyStandingAvgOrderByAggregateInput = {
    bestScore?: SortOrder
    totalScore?: SortOrder
    totalCoins?: SortOrder
    runsCount?: SortOrder
  }

  export type PlayWeeklyStandingMaxOrderByAggregateInput = {
    weekKey?: SortOrder
    gameKey?: SortOrder
    userId?: SortOrder
    bestScore?: SortOrder
    totalScore?: SortOrder
    totalCoins?: SortOrder
    runsCount?: SortOrder
    username?: SortOrder
    displayName?: SortOrder
    avatarUrl?: SortOrder
    updatedAt?: SortOrder
  }

  export type PlayWeeklyStandingMinOrderByAggregateInput = {
    weekKey?: SortOrder
    gameKey?: SortOrder
    userId?: SortOrder
    bestScore?: SortOrder
    totalScore?: SortOrder
    totalCoins?: SortOrder
    runsCount?: SortOrder
    username?: SortOrder
    displayName?: SortOrder
    avatarUrl?: SortOrder
    updatedAt?: SortOrder
  }

  export type PlayWeeklyStandingSumOrderByAggregateInput = {
    bestScore?: SortOrder
    totalScore?: SortOrder
    totalCoins?: SortOrder
    runsCount?: SortOrder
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

  export type PlayInviteListRelationFilter = {
    every?: PlayInviteWhereInput
    some?: PlayInviteWhereInput
    none?: PlayInviteWhereInput
  }

  export type PlayInviteOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type PlayRoomCountOrderByAggregateInput = {
    id?: SortOrder
    code?: SortOrder
    realm?: SortOrder
    gameKey?: SortOrder
    hostUserId?: SortOrder
    guestUserId?: SortOrder
    status?: SortOrder
    state?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type PlayRoomMaxOrderByAggregateInput = {
    id?: SortOrder
    code?: SortOrder
    realm?: SortOrder
    gameKey?: SortOrder
    hostUserId?: SortOrder
    guestUserId?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type PlayRoomMinOrderByAggregateInput = {
    id?: SortOrder
    code?: SortOrder
    realm?: SortOrder
    gameKey?: SortOrder
    hostUserId?: SortOrder
    guestUserId?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
    updatedAt?: SortOrder
  }

  export type PlayRoomScalarRelationFilter = {
    is?: PlayRoomWhereInput
    isNot?: PlayRoomWhereInput
  }

  export type PlayInviteCountOrderByAggregateInput = {
    id?: SortOrder
    roomId?: SortOrder
    fromUserId?: SortOrder
    fromUsername?: SortOrder
    toUserId?: SortOrder
    realm?: SortOrder
    gameKey?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
  }

  export type PlayInviteMaxOrderByAggregateInput = {
    id?: SortOrder
    roomId?: SortOrder
    fromUserId?: SortOrder
    fromUsername?: SortOrder
    toUserId?: SortOrder
    realm?: SortOrder
    gameKey?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
  }

  export type PlayInviteMinOrderByAggregateInput = {
    id?: SortOrder
    roomId?: SortOrder
    fromUserId?: SortOrder
    fromUsername?: SortOrder
    toUserId?: SortOrder
    realm?: SortOrder
    gameKey?: SortOrder
    status?: SortOrder
    createdAt?: SortOrder
  }

  export type GameParticipantCreateNestedManyWithoutMatchInput = {
    create?: XOR<GameParticipantCreateWithoutMatchInput, GameParticipantUncheckedCreateWithoutMatchInput> | GameParticipantCreateWithoutMatchInput[] | GameParticipantUncheckedCreateWithoutMatchInput[]
    connectOrCreate?: GameParticipantCreateOrConnectWithoutMatchInput | GameParticipantCreateOrConnectWithoutMatchInput[]
    createMany?: GameParticipantCreateManyMatchInputEnvelope
    connect?: GameParticipantWhereUniqueInput | GameParticipantWhereUniqueInput[]
  }

  export type GameMoveCreateNestedManyWithoutMatchInput = {
    create?: XOR<GameMoveCreateWithoutMatchInput, GameMoveUncheckedCreateWithoutMatchInput> | GameMoveCreateWithoutMatchInput[] | GameMoveUncheckedCreateWithoutMatchInput[]
    connectOrCreate?: GameMoveCreateOrConnectWithoutMatchInput | GameMoveCreateOrConnectWithoutMatchInput[]
    createMany?: GameMoveCreateManyMatchInputEnvelope
    connect?: GameMoveWhereUniqueInput | GameMoveWhereUniqueInput[]
  }

  export type GameParticipantUncheckedCreateNestedManyWithoutMatchInput = {
    create?: XOR<GameParticipantCreateWithoutMatchInput, GameParticipantUncheckedCreateWithoutMatchInput> | GameParticipantCreateWithoutMatchInput[] | GameParticipantUncheckedCreateWithoutMatchInput[]
    connectOrCreate?: GameParticipantCreateOrConnectWithoutMatchInput | GameParticipantCreateOrConnectWithoutMatchInput[]
    createMany?: GameParticipantCreateManyMatchInputEnvelope
    connect?: GameParticipantWhereUniqueInput | GameParticipantWhereUniqueInput[]
  }

  export type GameMoveUncheckedCreateNestedManyWithoutMatchInput = {
    create?: XOR<GameMoveCreateWithoutMatchInput, GameMoveUncheckedCreateWithoutMatchInput> | GameMoveCreateWithoutMatchInput[] | GameMoveUncheckedCreateWithoutMatchInput[]
    connectOrCreate?: GameMoveCreateOrConnectWithoutMatchInput | GameMoveCreateOrConnectWithoutMatchInput[]
    createMany?: GameMoveCreateManyMatchInputEnvelope
    connect?: GameMoveWhereUniqueInput | GameMoveWhereUniqueInput[]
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

  export type GameParticipantUpdateManyWithoutMatchNestedInput = {
    create?: XOR<GameParticipantCreateWithoutMatchInput, GameParticipantUncheckedCreateWithoutMatchInput> | GameParticipantCreateWithoutMatchInput[] | GameParticipantUncheckedCreateWithoutMatchInput[]
    connectOrCreate?: GameParticipantCreateOrConnectWithoutMatchInput | GameParticipantCreateOrConnectWithoutMatchInput[]
    upsert?: GameParticipantUpsertWithWhereUniqueWithoutMatchInput | GameParticipantUpsertWithWhereUniqueWithoutMatchInput[]
    createMany?: GameParticipantCreateManyMatchInputEnvelope
    set?: GameParticipantWhereUniqueInput | GameParticipantWhereUniqueInput[]
    disconnect?: GameParticipantWhereUniqueInput | GameParticipantWhereUniqueInput[]
    delete?: GameParticipantWhereUniqueInput | GameParticipantWhereUniqueInput[]
    connect?: GameParticipantWhereUniqueInput | GameParticipantWhereUniqueInput[]
    update?: GameParticipantUpdateWithWhereUniqueWithoutMatchInput | GameParticipantUpdateWithWhereUniqueWithoutMatchInput[]
    updateMany?: GameParticipantUpdateManyWithWhereWithoutMatchInput | GameParticipantUpdateManyWithWhereWithoutMatchInput[]
    deleteMany?: GameParticipantScalarWhereInput | GameParticipantScalarWhereInput[]
  }

  export type GameMoveUpdateManyWithoutMatchNestedInput = {
    create?: XOR<GameMoveCreateWithoutMatchInput, GameMoveUncheckedCreateWithoutMatchInput> | GameMoveCreateWithoutMatchInput[] | GameMoveUncheckedCreateWithoutMatchInput[]
    connectOrCreate?: GameMoveCreateOrConnectWithoutMatchInput | GameMoveCreateOrConnectWithoutMatchInput[]
    upsert?: GameMoveUpsertWithWhereUniqueWithoutMatchInput | GameMoveUpsertWithWhereUniqueWithoutMatchInput[]
    createMany?: GameMoveCreateManyMatchInputEnvelope
    set?: GameMoveWhereUniqueInput | GameMoveWhereUniqueInput[]
    disconnect?: GameMoveWhereUniqueInput | GameMoveWhereUniqueInput[]
    delete?: GameMoveWhereUniqueInput | GameMoveWhereUniqueInput[]
    connect?: GameMoveWhereUniqueInput | GameMoveWhereUniqueInput[]
    update?: GameMoveUpdateWithWhereUniqueWithoutMatchInput | GameMoveUpdateWithWhereUniqueWithoutMatchInput[]
    updateMany?: GameMoveUpdateManyWithWhereWithoutMatchInput | GameMoveUpdateManyWithWhereWithoutMatchInput[]
    deleteMany?: GameMoveScalarWhereInput | GameMoveScalarWhereInput[]
  }

  export type GameParticipantUncheckedUpdateManyWithoutMatchNestedInput = {
    create?: XOR<GameParticipantCreateWithoutMatchInput, GameParticipantUncheckedCreateWithoutMatchInput> | GameParticipantCreateWithoutMatchInput[] | GameParticipantUncheckedCreateWithoutMatchInput[]
    connectOrCreate?: GameParticipantCreateOrConnectWithoutMatchInput | GameParticipantCreateOrConnectWithoutMatchInput[]
    upsert?: GameParticipantUpsertWithWhereUniqueWithoutMatchInput | GameParticipantUpsertWithWhereUniqueWithoutMatchInput[]
    createMany?: GameParticipantCreateManyMatchInputEnvelope
    set?: GameParticipantWhereUniqueInput | GameParticipantWhereUniqueInput[]
    disconnect?: GameParticipantWhereUniqueInput | GameParticipantWhereUniqueInput[]
    delete?: GameParticipantWhereUniqueInput | GameParticipantWhereUniqueInput[]
    connect?: GameParticipantWhereUniqueInput | GameParticipantWhereUniqueInput[]
    update?: GameParticipantUpdateWithWhereUniqueWithoutMatchInput | GameParticipantUpdateWithWhereUniqueWithoutMatchInput[]
    updateMany?: GameParticipantUpdateManyWithWhereWithoutMatchInput | GameParticipantUpdateManyWithWhereWithoutMatchInput[]
    deleteMany?: GameParticipantScalarWhereInput | GameParticipantScalarWhereInput[]
  }

  export type GameMoveUncheckedUpdateManyWithoutMatchNestedInput = {
    create?: XOR<GameMoveCreateWithoutMatchInput, GameMoveUncheckedCreateWithoutMatchInput> | GameMoveCreateWithoutMatchInput[] | GameMoveUncheckedCreateWithoutMatchInput[]
    connectOrCreate?: GameMoveCreateOrConnectWithoutMatchInput | GameMoveCreateOrConnectWithoutMatchInput[]
    upsert?: GameMoveUpsertWithWhereUniqueWithoutMatchInput | GameMoveUpsertWithWhereUniqueWithoutMatchInput[]
    createMany?: GameMoveCreateManyMatchInputEnvelope
    set?: GameMoveWhereUniqueInput | GameMoveWhereUniqueInput[]
    disconnect?: GameMoveWhereUniqueInput | GameMoveWhereUniqueInput[]
    delete?: GameMoveWhereUniqueInput | GameMoveWhereUniqueInput[]
    connect?: GameMoveWhereUniqueInput | GameMoveWhereUniqueInput[]
    update?: GameMoveUpdateWithWhereUniqueWithoutMatchInput | GameMoveUpdateWithWhereUniqueWithoutMatchInput[]
    updateMany?: GameMoveUpdateManyWithWhereWithoutMatchInput | GameMoveUpdateManyWithWhereWithoutMatchInput[]
    deleteMany?: GameMoveScalarWhereInput | GameMoveScalarWhereInput[]
  }

  export type GameMatchCreateNestedOneWithoutPlayersInput = {
    create?: XOR<GameMatchCreateWithoutPlayersInput, GameMatchUncheckedCreateWithoutPlayersInput>
    connectOrCreate?: GameMatchCreateOrConnectWithoutPlayersInput
    connect?: GameMatchWhereUniqueInput
  }

  export type GameMatchUpdateOneRequiredWithoutPlayersNestedInput = {
    create?: XOR<GameMatchCreateWithoutPlayersInput, GameMatchUncheckedCreateWithoutPlayersInput>
    connectOrCreate?: GameMatchCreateOrConnectWithoutPlayersInput
    upsert?: GameMatchUpsertWithoutPlayersInput
    connect?: GameMatchWhereUniqueInput
    update?: XOR<XOR<GameMatchUpdateToOneWithWhereWithoutPlayersInput, GameMatchUpdateWithoutPlayersInput>, GameMatchUncheckedUpdateWithoutPlayersInput>
  }

  export type GameMatchCreateNestedOneWithoutMovesInput = {
    create?: XOR<GameMatchCreateWithoutMovesInput, GameMatchUncheckedCreateWithoutMovesInput>
    connectOrCreate?: GameMatchCreateOrConnectWithoutMovesInput
    connect?: GameMatchWhereUniqueInput
  }

  export type GameMatchUpdateOneRequiredWithoutMovesNestedInput = {
    create?: XOR<GameMatchCreateWithoutMovesInput, GameMatchUncheckedCreateWithoutMovesInput>
    connectOrCreate?: GameMatchCreateOrConnectWithoutMovesInput
    upsert?: GameMatchUpsertWithoutMovesInput
    connect?: GameMatchWhereUniqueInput
    update?: XOR<XOR<GameMatchUpdateToOneWithWhereWithoutMovesInput, GameMatchUpdateWithoutMovesInput>, GameMatchUncheckedUpdateWithoutMovesInput>
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type PlayInviteCreateNestedManyWithoutRoomInput = {
    create?: XOR<PlayInviteCreateWithoutRoomInput, PlayInviteUncheckedCreateWithoutRoomInput> | PlayInviteCreateWithoutRoomInput[] | PlayInviteUncheckedCreateWithoutRoomInput[]
    connectOrCreate?: PlayInviteCreateOrConnectWithoutRoomInput | PlayInviteCreateOrConnectWithoutRoomInput[]
    createMany?: PlayInviteCreateManyRoomInputEnvelope
    connect?: PlayInviteWhereUniqueInput | PlayInviteWhereUniqueInput[]
  }

  export type PlayInviteUncheckedCreateNestedManyWithoutRoomInput = {
    create?: XOR<PlayInviteCreateWithoutRoomInput, PlayInviteUncheckedCreateWithoutRoomInput> | PlayInviteCreateWithoutRoomInput[] | PlayInviteUncheckedCreateWithoutRoomInput[]
    connectOrCreate?: PlayInviteCreateOrConnectWithoutRoomInput | PlayInviteCreateOrConnectWithoutRoomInput[]
    createMany?: PlayInviteCreateManyRoomInputEnvelope
    connect?: PlayInviteWhereUniqueInput | PlayInviteWhereUniqueInput[]
  }

  export type PlayInviteUpdateManyWithoutRoomNestedInput = {
    create?: XOR<PlayInviteCreateWithoutRoomInput, PlayInviteUncheckedCreateWithoutRoomInput> | PlayInviteCreateWithoutRoomInput[] | PlayInviteUncheckedCreateWithoutRoomInput[]
    connectOrCreate?: PlayInviteCreateOrConnectWithoutRoomInput | PlayInviteCreateOrConnectWithoutRoomInput[]
    upsert?: PlayInviteUpsertWithWhereUniqueWithoutRoomInput | PlayInviteUpsertWithWhereUniqueWithoutRoomInput[]
    createMany?: PlayInviteCreateManyRoomInputEnvelope
    set?: PlayInviteWhereUniqueInput | PlayInviteWhereUniqueInput[]
    disconnect?: PlayInviteWhereUniqueInput | PlayInviteWhereUniqueInput[]
    delete?: PlayInviteWhereUniqueInput | PlayInviteWhereUniqueInput[]
    connect?: PlayInviteWhereUniqueInput | PlayInviteWhereUniqueInput[]
    update?: PlayInviteUpdateWithWhereUniqueWithoutRoomInput | PlayInviteUpdateWithWhereUniqueWithoutRoomInput[]
    updateMany?: PlayInviteUpdateManyWithWhereWithoutRoomInput | PlayInviteUpdateManyWithWhereWithoutRoomInput[]
    deleteMany?: PlayInviteScalarWhereInput | PlayInviteScalarWhereInput[]
  }

  export type PlayInviteUncheckedUpdateManyWithoutRoomNestedInput = {
    create?: XOR<PlayInviteCreateWithoutRoomInput, PlayInviteUncheckedCreateWithoutRoomInput> | PlayInviteCreateWithoutRoomInput[] | PlayInviteUncheckedCreateWithoutRoomInput[]
    connectOrCreate?: PlayInviteCreateOrConnectWithoutRoomInput | PlayInviteCreateOrConnectWithoutRoomInput[]
    upsert?: PlayInviteUpsertWithWhereUniqueWithoutRoomInput | PlayInviteUpsertWithWhereUniqueWithoutRoomInput[]
    createMany?: PlayInviteCreateManyRoomInputEnvelope
    set?: PlayInviteWhereUniqueInput | PlayInviteWhereUniqueInput[]
    disconnect?: PlayInviteWhereUniqueInput | PlayInviteWhereUniqueInput[]
    delete?: PlayInviteWhereUniqueInput | PlayInviteWhereUniqueInput[]
    connect?: PlayInviteWhereUniqueInput | PlayInviteWhereUniqueInput[]
    update?: PlayInviteUpdateWithWhereUniqueWithoutRoomInput | PlayInviteUpdateWithWhereUniqueWithoutRoomInput[]
    updateMany?: PlayInviteUpdateManyWithWhereWithoutRoomInput | PlayInviteUpdateManyWithWhereWithoutRoomInput[]
    deleteMany?: PlayInviteScalarWhereInput | PlayInviteScalarWhereInput[]
  }

  export type PlayRoomCreateNestedOneWithoutInvitesInput = {
    create?: XOR<PlayRoomCreateWithoutInvitesInput, PlayRoomUncheckedCreateWithoutInvitesInput>
    connectOrCreate?: PlayRoomCreateOrConnectWithoutInvitesInput
    connect?: PlayRoomWhereUniqueInput
  }

  export type PlayRoomUpdateOneRequiredWithoutInvitesNestedInput = {
    create?: XOR<PlayRoomCreateWithoutInvitesInput, PlayRoomUncheckedCreateWithoutInvitesInput>
    connectOrCreate?: PlayRoomCreateOrConnectWithoutInvitesInput
    upsert?: PlayRoomUpsertWithoutInvitesInput
    connect?: PlayRoomWhereUniqueInput
    update?: XOR<XOR<PlayRoomUpdateToOneWithWhereWithoutInvitesInput, PlayRoomUpdateWithoutInvitesInput>, PlayRoomUncheckedUpdateWithoutInvitesInput>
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

  export type GameParticipantCreateWithoutMatchInput = {
    userId: string
    role?: string
    seat?: number
    joinedAt?: Date | string
  }

  export type GameParticipantUncheckedCreateWithoutMatchInput = {
    userId: string
    role?: string
    seat?: number
    joinedAt?: Date | string
  }

  export type GameParticipantCreateOrConnectWithoutMatchInput = {
    where: GameParticipantWhereUniqueInput
    create: XOR<GameParticipantCreateWithoutMatchInput, GameParticipantUncheckedCreateWithoutMatchInput>
  }

  export type GameParticipantCreateManyMatchInputEnvelope = {
    data: GameParticipantCreateManyMatchInput | GameParticipantCreateManyMatchInput[]
    skipDuplicates?: boolean
  }

  export type GameMoveCreateWithoutMatchInput = {
    id?: string
    actorId: string
    idempotencyKey: string
    turn: number
    action: JsonNullValueInput | InputJsonValue
    resultState: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type GameMoveUncheckedCreateWithoutMatchInput = {
    id?: string
    actorId: string
    idempotencyKey: string
    turn: number
    action: JsonNullValueInput | InputJsonValue
    resultState: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type GameMoveCreateOrConnectWithoutMatchInput = {
    where: GameMoveWhereUniqueInput
    create: XOR<GameMoveCreateWithoutMatchInput, GameMoveUncheckedCreateWithoutMatchInput>
  }

  export type GameMoveCreateManyMatchInputEnvelope = {
    data: GameMoveCreateManyMatchInput | GameMoveCreateManyMatchInput[]
    skipDuplicates?: boolean
  }

  export type GameParticipantUpsertWithWhereUniqueWithoutMatchInput = {
    where: GameParticipantWhereUniqueInput
    update: XOR<GameParticipantUpdateWithoutMatchInput, GameParticipantUncheckedUpdateWithoutMatchInput>
    create: XOR<GameParticipantCreateWithoutMatchInput, GameParticipantUncheckedCreateWithoutMatchInput>
  }

  export type GameParticipantUpdateWithWhereUniqueWithoutMatchInput = {
    where: GameParticipantWhereUniqueInput
    data: XOR<GameParticipantUpdateWithoutMatchInput, GameParticipantUncheckedUpdateWithoutMatchInput>
  }

  export type GameParticipantUpdateManyWithWhereWithoutMatchInput = {
    where: GameParticipantScalarWhereInput
    data: XOR<GameParticipantUpdateManyMutationInput, GameParticipantUncheckedUpdateManyWithoutMatchInput>
  }

  export type GameParticipantScalarWhereInput = {
    AND?: GameParticipantScalarWhereInput | GameParticipantScalarWhereInput[]
    OR?: GameParticipantScalarWhereInput[]
    NOT?: GameParticipantScalarWhereInput | GameParticipantScalarWhereInput[]
    matchId?: UuidFilter<"GameParticipant"> | string
    userId?: UuidFilter<"GameParticipant"> | string
    role?: StringFilter<"GameParticipant"> | string
    seat?: IntFilter<"GameParticipant"> | number
    joinedAt?: DateTimeFilter<"GameParticipant"> | Date | string
  }

  export type GameMoveUpsertWithWhereUniqueWithoutMatchInput = {
    where: GameMoveWhereUniqueInput
    update: XOR<GameMoveUpdateWithoutMatchInput, GameMoveUncheckedUpdateWithoutMatchInput>
    create: XOR<GameMoveCreateWithoutMatchInput, GameMoveUncheckedCreateWithoutMatchInput>
  }

  export type GameMoveUpdateWithWhereUniqueWithoutMatchInput = {
    where: GameMoveWhereUniqueInput
    data: XOR<GameMoveUpdateWithoutMatchInput, GameMoveUncheckedUpdateWithoutMatchInput>
  }

  export type GameMoveUpdateManyWithWhereWithoutMatchInput = {
    where: GameMoveScalarWhereInput
    data: XOR<GameMoveUpdateManyMutationInput, GameMoveUncheckedUpdateManyWithoutMatchInput>
  }

  export type GameMoveScalarWhereInput = {
    AND?: GameMoveScalarWhereInput | GameMoveScalarWhereInput[]
    OR?: GameMoveScalarWhereInput[]
    NOT?: GameMoveScalarWhereInput | GameMoveScalarWhereInput[]
    id?: UuidFilter<"GameMove"> | string
    matchId?: UuidFilter<"GameMove"> | string
    actorId?: UuidFilter<"GameMove"> | string
    idempotencyKey?: UuidFilter<"GameMove"> | string
    turn?: IntFilter<"GameMove"> | number
    action?: JsonFilter<"GameMove">
    resultState?: JsonFilter<"GameMove">
    createdAt?: DateTimeFilter<"GameMove"> | Date | string
  }

  export type GameMatchCreateWithoutPlayersInput = {
    id?: string
    kind: string
    mode: string
    status?: string
    creatorId: string
    winnerId?: string | null
    rematchOfId?: string | null
    turn?: number
    eloDelta?: number
    state: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
    moves?: GameMoveCreateNestedManyWithoutMatchInput
  }

  export type GameMatchUncheckedCreateWithoutPlayersInput = {
    id?: string
    kind: string
    mode: string
    status?: string
    creatorId: string
    winnerId?: string | null
    rematchOfId?: string | null
    turn?: number
    eloDelta?: number
    state: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
    moves?: GameMoveUncheckedCreateNestedManyWithoutMatchInput
  }

  export type GameMatchCreateOrConnectWithoutPlayersInput = {
    where: GameMatchWhereUniqueInput
    create: XOR<GameMatchCreateWithoutPlayersInput, GameMatchUncheckedCreateWithoutPlayersInput>
  }

  export type GameMatchUpsertWithoutPlayersInput = {
    update: XOR<GameMatchUpdateWithoutPlayersInput, GameMatchUncheckedUpdateWithoutPlayersInput>
    create: XOR<GameMatchCreateWithoutPlayersInput, GameMatchUncheckedCreateWithoutPlayersInput>
    where?: GameMatchWhereInput
  }

  export type GameMatchUpdateToOneWithWhereWithoutPlayersInput = {
    where?: GameMatchWhereInput
    data: XOR<GameMatchUpdateWithoutPlayersInput, GameMatchUncheckedUpdateWithoutPlayersInput>
  }

  export type GameMatchUpdateWithoutPlayersInput = {
    id?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    winnerId?: NullableStringFieldUpdateOperationsInput | string | null
    rematchOfId?: NullableStringFieldUpdateOperationsInput | string | null
    turn?: IntFieldUpdateOperationsInput | number
    eloDelta?: IntFieldUpdateOperationsInput | number
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    moves?: GameMoveUpdateManyWithoutMatchNestedInput
  }

  export type GameMatchUncheckedUpdateWithoutPlayersInput = {
    id?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    winnerId?: NullableStringFieldUpdateOperationsInput | string | null
    rematchOfId?: NullableStringFieldUpdateOperationsInput | string | null
    turn?: IntFieldUpdateOperationsInput | number
    eloDelta?: IntFieldUpdateOperationsInput | number
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    moves?: GameMoveUncheckedUpdateManyWithoutMatchNestedInput
  }

  export type GameMatchCreateWithoutMovesInput = {
    id?: string
    kind: string
    mode: string
    status?: string
    creatorId: string
    winnerId?: string | null
    rematchOfId?: string | null
    turn?: number
    eloDelta?: number
    state: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
    players?: GameParticipantCreateNestedManyWithoutMatchInput
  }

  export type GameMatchUncheckedCreateWithoutMovesInput = {
    id?: string
    kind: string
    mode: string
    status?: string
    creatorId: string
    winnerId?: string | null
    rematchOfId?: string | null
    turn?: number
    eloDelta?: number
    state: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
    players?: GameParticipantUncheckedCreateNestedManyWithoutMatchInput
  }

  export type GameMatchCreateOrConnectWithoutMovesInput = {
    where: GameMatchWhereUniqueInput
    create: XOR<GameMatchCreateWithoutMovesInput, GameMatchUncheckedCreateWithoutMovesInput>
  }

  export type GameMatchUpsertWithoutMovesInput = {
    update: XOR<GameMatchUpdateWithoutMovesInput, GameMatchUncheckedUpdateWithoutMovesInput>
    create: XOR<GameMatchCreateWithoutMovesInput, GameMatchUncheckedCreateWithoutMovesInput>
    where?: GameMatchWhereInput
  }

  export type GameMatchUpdateToOneWithWhereWithoutMovesInput = {
    where?: GameMatchWhereInput
    data: XOR<GameMatchUpdateWithoutMovesInput, GameMatchUncheckedUpdateWithoutMovesInput>
  }

  export type GameMatchUpdateWithoutMovesInput = {
    id?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    winnerId?: NullableStringFieldUpdateOperationsInput | string | null
    rematchOfId?: NullableStringFieldUpdateOperationsInput | string | null
    turn?: IntFieldUpdateOperationsInput | number
    eloDelta?: IntFieldUpdateOperationsInput | number
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    players?: GameParticipantUpdateManyWithoutMatchNestedInput
  }

  export type GameMatchUncheckedUpdateWithoutMovesInput = {
    id?: StringFieldUpdateOperationsInput | string
    kind?: StringFieldUpdateOperationsInput | string
    mode?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    creatorId?: StringFieldUpdateOperationsInput | string
    winnerId?: NullableStringFieldUpdateOperationsInput | string | null
    rematchOfId?: NullableStringFieldUpdateOperationsInput | string | null
    turn?: IntFieldUpdateOperationsInput | number
    eloDelta?: IntFieldUpdateOperationsInput | number
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
    players?: GameParticipantUncheckedUpdateManyWithoutMatchNestedInput
  }

  export type PlayInviteCreateWithoutRoomInput = {
    id?: string
    fromUserId: string
    fromUsername?: string | null
    toUserId: string
    realm: string
    gameKey: string
    status?: string
    createdAt?: Date | string
  }

  export type PlayInviteUncheckedCreateWithoutRoomInput = {
    id?: string
    fromUserId: string
    fromUsername?: string | null
    toUserId: string
    realm: string
    gameKey: string
    status?: string
    createdAt?: Date | string
  }

  export type PlayInviteCreateOrConnectWithoutRoomInput = {
    where: PlayInviteWhereUniqueInput
    create: XOR<PlayInviteCreateWithoutRoomInput, PlayInviteUncheckedCreateWithoutRoomInput>
  }

  export type PlayInviteCreateManyRoomInputEnvelope = {
    data: PlayInviteCreateManyRoomInput | PlayInviteCreateManyRoomInput[]
    skipDuplicates?: boolean
  }

  export type PlayInviteUpsertWithWhereUniqueWithoutRoomInput = {
    where: PlayInviteWhereUniqueInput
    update: XOR<PlayInviteUpdateWithoutRoomInput, PlayInviteUncheckedUpdateWithoutRoomInput>
    create: XOR<PlayInviteCreateWithoutRoomInput, PlayInviteUncheckedCreateWithoutRoomInput>
  }

  export type PlayInviteUpdateWithWhereUniqueWithoutRoomInput = {
    where: PlayInviteWhereUniqueInput
    data: XOR<PlayInviteUpdateWithoutRoomInput, PlayInviteUncheckedUpdateWithoutRoomInput>
  }

  export type PlayInviteUpdateManyWithWhereWithoutRoomInput = {
    where: PlayInviteScalarWhereInput
    data: XOR<PlayInviteUpdateManyMutationInput, PlayInviteUncheckedUpdateManyWithoutRoomInput>
  }

  export type PlayInviteScalarWhereInput = {
    AND?: PlayInviteScalarWhereInput | PlayInviteScalarWhereInput[]
    OR?: PlayInviteScalarWhereInput[]
    NOT?: PlayInviteScalarWhereInput | PlayInviteScalarWhereInput[]
    id?: UuidFilter<"PlayInvite"> | string
    roomId?: UuidFilter<"PlayInvite"> | string
    fromUserId?: UuidFilter<"PlayInvite"> | string
    fromUsername?: StringNullableFilter<"PlayInvite"> | string | null
    toUserId?: UuidFilter<"PlayInvite"> | string
    realm?: StringFilter<"PlayInvite"> | string
    gameKey?: StringFilter<"PlayInvite"> | string
    status?: StringFilter<"PlayInvite"> | string
    createdAt?: DateTimeFilter<"PlayInvite"> | Date | string
  }

  export type PlayRoomCreateWithoutInvitesInput = {
    id?: string
    code: string
    realm: string
    gameKey: string
    hostUserId: string
    guestUserId?: string | null
    status?: string
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type PlayRoomUncheckedCreateWithoutInvitesInput = {
    id?: string
    code: string
    realm: string
    gameKey: string
    hostUserId: string
    guestUserId?: string | null
    status?: string
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
    updatedAt?: Date | string
  }

  export type PlayRoomCreateOrConnectWithoutInvitesInput = {
    where: PlayRoomWhereUniqueInput
    create: XOR<PlayRoomCreateWithoutInvitesInput, PlayRoomUncheckedCreateWithoutInvitesInput>
  }

  export type PlayRoomUpsertWithoutInvitesInput = {
    update: XOR<PlayRoomUpdateWithoutInvitesInput, PlayRoomUncheckedUpdateWithoutInvitesInput>
    create: XOR<PlayRoomCreateWithoutInvitesInput, PlayRoomUncheckedCreateWithoutInvitesInput>
    where?: PlayRoomWhereInput
  }

  export type PlayRoomUpdateToOneWithWhereWithoutInvitesInput = {
    where?: PlayRoomWhereInput
    data: XOR<PlayRoomUpdateWithoutInvitesInput, PlayRoomUncheckedUpdateWithoutInvitesInput>
  }

  export type PlayRoomUpdateWithoutInvitesInput = {
    id?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    realm?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    hostUserId?: StringFieldUpdateOperationsInput | string
    guestUserId?: NullableStringFieldUpdateOperationsInput | string | null
    status?: StringFieldUpdateOperationsInput | string
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayRoomUncheckedUpdateWithoutInvitesInput = {
    id?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    realm?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    hostUserId?: StringFieldUpdateOperationsInput | string
    guestUserId?: NullableStringFieldUpdateOperationsInput | string | null
    status?: StringFieldUpdateOperationsInput | string
    state?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameParticipantCreateManyMatchInput = {
    userId: string
    role?: string
    seat?: number
    joinedAt?: Date | string
  }

  export type GameMoveCreateManyMatchInput = {
    id?: string
    actorId: string
    idempotencyKey: string
    turn: number
    action: JsonNullValueInput | InputJsonValue
    resultState: JsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type GameParticipantUpdateWithoutMatchInput = {
    userId?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    seat?: IntFieldUpdateOperationsInput | number
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameParticipantUncheckedUpdateWithoutMatchInput = {
    userId?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    seat?: IntFieldUpdateOperationsInput | number
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameParticipantUncheckedUpdateManyWithoutMatchInput = {
    userId?: StringFieldUpdateOperationsInput | string
    role?: StringFieldUpdateOperationsInput | string
    seat?: IntFieldUpdateOperationsInput | number
    joinedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameMoveUpdateWithoutMatchInput = {
    id?: StringFieldUpdateOperationsInput | string
    actorId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    turn?: IntFieldUpdateOperationsInput | number
    action?: JsonNullValueInput | InputJsonValue
    resultState?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameMoveUncheckedUpdateWithoutMatchInput = {
    id?: StringFieldUpdateOperationsInput | string
    actorId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    turn?: IntFieldUpdateOperationsInput | number
    action?: JsonNullValueInput | InputJsonValue
    resultState?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type GameMoveUncheckedUpdateManyWithoutMatchInput = {
    id?: StringFieldUpdateOperationsInput | string
    actorId?: StringFieldUpdateOperationsInput | string
    idempotencyKey?: StringFieldUpdateOperationsInput | string
    turn?: IntFieldUpdateOperationsInput | number
    action?: JsonNullValueInput | InputJsonValue
    resultState?: JsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayInviteCreateManyRoomInput = {
    id?: string
    fromUserId: string
    fromUsername?: string | null
    toUserId: string
    realm: string
    gameKey: string
    status?: string
    createdAt?: Date | string
  }

  export type PlayInviteUpdateWithoutRoomInput = {
    id?: StringFieldUpdateOperationsInput | string
    fromUserId?: StringFieldUpdateOperationsInput | string
    fromUsername?: NullableStringFieldUpdateOperationsInput | string | null
    toUserId?: StringFieldUpdateOperationsInput | string
    realm?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayInviteUncheckedUpdateWithoutRoomInput = {
    id?: StringFieldUpdateOperationsInput | string
    fromUserId?: StringFieldUpdateOperationsInput | string
    fromUsername?: NullableStringFieldUpdateOperationsInput | string | null
    toUserId?: StringFieldUpdateOperationsInput | string
    realm?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
    status?: StringFieldUpdateOperationsInput | string
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type PlayInviteUncheckedUpdateManyWithoutRoomInput = {
    id?: StringFieldUpdateOperationsInput | string
    fromUserId?: StringFieldUpdateOperationsInput | string
    fromUsername?: NullableStringFieldUpdateOperationsInput | string | null
    toUserId?: StringFieldUpdateOperationsInput | string
    realm?: StringFieldUpdateOperationsInput | string
    gameKey?: StringFieldUpdateOperationsInput | string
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