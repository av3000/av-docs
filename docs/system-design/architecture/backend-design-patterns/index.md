---
title: Backend design patterns
sidebar_label: Ten patterns compared
description: Ten backend patterns, from Repository to Circuit Breaker, compared by the problem each one solves, what it costs and when to skip it.
---

## The core questions

A pattern earns its place by answering one of three questions:

- **What is likely to change?** Vendors, pricing and shipping rules, the number of follow-up actions.
- **What must not leak?** Queries, vendor data formats and caching code should stay out of business rules.
- **What happens when a dependency is slow or down?**

They also work at two scales:

- **In the code:** the first eight arrange classes inside one program. Most can wait until the problem appears.
- **In the system:** CQRS with separate databases and Circuit Breaker deal with load and failure between systems, and need monitoring once live.

For larger structural choices, see [Backend architecture patterns](../backend-architecture-patterns/index.md).

## Comparison

| Pattern | Problem | Mechanism | Use when | Skip when |
| --- | --- | --- | --- | --- |
| [Repository](#repository) | Queries mixed into business code | Data access behind an interface | Rules are worth testing without a database | The ORM already does the job for simple CRUD |
| [Factory](#factory) | Creation code copied into callers | One place decides what to build | The variant depends on configuration or context | There is one class and a plain constructor |
| [Singleton](#singleton) | Shared resource created many times | One instance per process | The object is costly and safe to share | It holds user or request data |
| [Strategy](#strategy) | A growing if/else of business rules | One class per rule, same interface | Rules vary and keep being added | There are two stable cases |
| [Observer](#observer) | One action knows all its side effects | Publish an event, listeners react | Follow-up actions are independent | A step must succeed for the action to count |
| [Builder](#builder) | Constructors with many optional values | Set values step by step, then build | Construction has steps or rules | Named arguments or an options object will do |
| [Adapter](#adapter) | A vendor's format spreads through the code | Translate at the edge | The other side is outside your control | Both sides are yours and can be changed |
| [Decorator](#decorator) | Caching and logging mixed into a service | Wrap it, keep the interface | The extra behaviour is optional or reusable | The behaviour is part of the business rule itself |
| [CQRS](#cqrs) | One model serves reads and writes badly | Separate commands from queries | Reads and writes have different needs | Simple CRUD |
| [Circuit Breaker](#circuit-breaker) | A failing service drags its callers down | Stop calling after repeated failures | Calling a remote service that can fail or hang | The call is local, or a background job can simply retry later |

## Data and object creation

### Repository {#repository}

- **Problem:** one class runs queries, checks rules and shapes responses, so none of it can be tested or changed alone.
- **How:** business code asks an interface for `find` or `save`. A class in the data layer does the rest.
- **Strength:** rules can be tested without a database, and queries live in one place.
- **Trade-off:** another layer to maintain. Transactions, query behaviour and performance still show through it.
- **Often confused with:** an ORM, which maps rows to objects. A repository speaks the language of the business.

### Factory {#factory}

- **Problem:** moving uploads from local disk to cloud storage means editing every place that opens the disk.
- **How:** callers ask for file storage. The factory checks the environment and hands back the matching kind.
- **Strength:** adding a variant touches one file.
- **Trade-off:** pure indirection while only one variant exists. A dependency injection container often does this already.
- **Often confused with:** Strategy. A factory decides what to create; a strategy is what gets used.

More: [Factory Method in Angular](../../../frontend/angular/design-patterns/creational-patterns/factory-method.md).

### Singleton {#singleton}

- **Problem:** several copies of one shared resource waste memory or disagree with each other.
- **How:** the program creates one instance and hands it to everyone.
- **Strength:** one connection pool, one loaded configuration.
- **Trade-off:** used as a global variable, it hides dependencies and lets one test affect the next.
- **In practice:** register the class as a singleton in the container and keep the class itself ordinary.

More: [Singleton in Angular](../../../frontend/angular/design-patterns/creational-patterns/singleton.md).

## Changing behaviour and side effects

### Strategy {#strategy}

- **Problem:** every new shipping option makes the same price calculation longer and riskier to edit.
- **How:** each option becomes a class with the same interface, and one is selected at runtime.
- **Strength:** a new option is a new class, tested by itself.
- **Trade-off:** more classes, and the selection logic still has to live somewhere.

More: [Strategy in Angular](../../../frontend/angular/design-patterns/behavioural-patterns/strategy.md).

### Observer {#observer}

- **Problem:** placing an order also updates stock, sends an email and adds points, and the order code knows about all of it.
- **How:** the order code publishes `OrderPlaced`. Each listener does its own part.
- **Strength:** a new reaction needs no change to the order code.
- **Trade-off:** the full flow is no longer visible in one place, and someone must decide what happens when a listener fails.
- **Often confused with:** Kafka or RabbitMQ. Observer runs inside one process. A broker adds storage and delivery between processes, and with them duplicates, ordering and the risk of saving the order but losing the event.

More: [Outbox, Inbox and idempotency](../backend-architecture-patterns/production-and-reliability.md), [Observer in Angular](../../../frontend/angular/design-patterns/behavioural-patterns/observer.md).

## Construction, integration and extension

### Builder {#builder}

- **Problem:** a constructor with a dozen values, where two can be swapped without anyone noticing.
- **How:** set each value by name, then call `build()`, which checks the result.
- **Strength:** readable calls, and one place to reject invalid combinations.
- **Trade-off:** a second class to keep in step with the first.

:::tip[From the comments]
Passing a single object to the constructor solves the same problem.
:::

With named arguments or object literals that is often enough. A builder pays off when construction has an order or rules.

More: [Builder in Angular](../../../frontend/angular/design-patterns/creational-patterns/builder.md).

### Adapter {#adapter}

- **Problem:** one carrier reports `trackingNo` with status `3`, another `shipment_ref` with status `DELIVERED`, and business code has to know both.
- **How:** a class per vendor translates requests, responses and errors into the application's own types.
- **Strength:** a vendor change stays inside one class.
- **Trade-off:** mappings need upkeep, and features that only one vendor has fit badly behind a shared interface.
- **Often confused with:** Decorator. An adapter changes the interface; a decorator keeps it.

More: [Adapter in Angular](../../../frontend/angular/design-patterns/structural-patterns/adapter.md).

### Decorator {#decorator}

- **Problem:** a price lookup of ten lines now also caches, logs and measures.
- **How:** a wrapper with the same interface adds one behaviour around the call. A caching wrapper may answer without calling the original. Wrappers can be stacked.
- **Strength:** the original stays small, and each addition can be removed.
- **Trade-off:** order matters, and deep stacks are hard to debug. Logging outside a cache records every call; inside it, only the misses.
- **Often confused with:**
  - **Middleware**, an ordered pipeline where each step decides whether to call the next, close to Chain of Responsibility. A decorator wraps one object behind that object's own interface.
  - **`@decorators` in TypeScript**, which annotate or modify a class when it is defined rather than wrapping an object.

More: [Decorator in Angular](../../../frontend/angular/design-patterns/structural-patterns/decorator.md).

## Load and failure

### CQRS {#cqrs}

- **Problem:** the model that protects the rules is a poor fit for the screens that read it.
- **How:** commands change data through one path, queries read it through another.
- **Strength:** each side can be shaped, tuned and scaled separately.
- **Trade-off:** more code. With two databases, reads can lag behind writes.
- **In practice:** start with separate code over one database. Returning a new ID from a command is common and fine.

More: [CQS and CQRS](../backend-architecture-patterns/cqrs.md).

### Circuit Breaker {#circuit-breaker}

- **Problem:** the recommendation service stops answering, product pages pile up waiting for it, and the whole shop becomes slow or unavailable.
- **How:** a guard around the call moves between three states.

```text
Closed    -- too many failures --> Open
Open      -- wait time is over --> Half-open
Half-open -- trial succeeds    --> Closed
Half-open -- trial fails       --> Open
```

- **Strength:** callers fail fast, and the struggling service gets room to recover.
- **Trade-off:** thresholds need tuning, and someone must decide what users see while it is open.
- **Works together with:** timeouts, so a hanging call counts as a failure, and retries, which should stop while the breaker is open.

Libraries include Resilience4j (Java) and Polly (.NET). Service meshes such as Istio offer a related form in the network layer: they limit connections and take failing instances out of rotation for a while, but the fallback stays in your code.

## Combining patterns

One checkout, step by step:

1. **Middleware** rejects the request if the customer is not signed in.
2. A **strategy** works out the shipping price.
3. A **repository** saves the order as pending.
4. A **factory** returns the payment provider set for that country.
5. An **adapter** turns the payment into that provider's format.
6. A **circuit breaker** guards the call. If it is open, the order stays pending and the customer is told. The call carries an idempotency key, so a retry cannot charge twice.
7. The order is marked as paid, and `OrderPaid` goes into an **outbox** in the same transaction.
8. A background job publishes the event through a broker, and its subscribers update stock and send the email. This is the **observer** idea across processes.
9. The order history page reads from its own **query** model.

None of these steps has to start out this way. Each pattern can be added when its problem appears.

## Common misconceptions

- **"A repository lets you change database for free."** It limits how much code changes. Queries, transactions and performance still need work.
- **"Tests with a mocked repository cover data access."** They cover the rules around it. The queries need tests against a real database.
- **"A singleton is unique."** Only within one process. Three servers have three.
- **"CQRS needs two databases."** It needs two paths through the code.
- **"A circuit breaker replaces retries."** A retry expects the next call to work; a breaker assumes it will not. They are used together.
- **"More patterns, better design."** Each one adds indirection. Without its problem, only the cost remains.

:::tip[From the comments]
Factory, Singleton and Builder are basic patterns found everywhere, not backend patterns in particular.
:::

## Vocabulary

<details>
<summary><strong>Interface</strong> (Contract, Port): A named list of operations a class promises to offer, without saying how they work.</summary>

Code that depends on the promise keeps working when the class behind it is replaced.

A caller asks for anything that fulfils the interface, for example something that can render a PDF. Which class does the work is decided elsewhere, usually by a dependency injection container.

On this page: Most of the ten patterns rely on it: the caller knows the interface, and the pattern decides what sits behind it.

In my projects:

- [japanese-vma: PDF renderer interface](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Application/Pdf/PdfRendererInterface.php): One method, with no mention of the library that does the rendering.

</details>

<details>
<summary><strong>Repository</strong> (Repository pattern): A class that hides data storage behind a collection-like interface, with methods such as find, create and delete.</summary>

If business code builds its own queries, it is tied to one way of storing data, repeats query logic and is hard to test.

The business layer depends on an interface that lists the operations it needs. A class in the data layer implements it with SQL or an ORM and returns business objects instead of raw rows.

On this page: The first pattern: it keeps queries out of business code and limits what a storage change can touch.

In my projects:

- [japanese-vma: article repository interface](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Application/Articles/Interfaces/Repositories/ArticleRepositoryInterface.php): The application layer's contract, mostly in domain types. Like many real repositories, it also has task-specific methods.
- [japanese-vma: article repository](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Infrastructure/Persistence/Repositories/ArticleRepository.php): The implementation, kept in the infrastructure layer.

</details>

<details>
<summary><strong>ORM</strong> (Object-Relational Mapper): A library that turns database rows into objects and changes to those objects back into SQL.</summary>

Writing that translation by hand for every table is repetitive and easy to get wrong.

Each table is described as a class. The library generates the queries, fills in the objects and tracks or saves their changes.

On this page: An ORM already hides most SQL, so a repository that only forwards calls to it adds little.

</details>

<details>
<summary><strong>Test double</strong> (Umbrella term for stub, fake and mock): A stand-in object used in a test in place of a real dependency, such as a database or a payment provider.</summary>

Real dependencies make tests slow, and failures such as an outage are hard to trigger on demand.

The stand-in implements the same interface and returns prepared answers. It shows that the code under test behaves well given those answers, not that the real dependency gives them.

On this page: Repositories and adapters are natural places to insert one. The queries themselves still need a test against a real database.

</details>

<details>
<summary><strong>Factory</strong> (Factory pattern): A function or class whose job is to create other objects, hiding which class is built and how.</summary>

When creation code is copied into every caller, adding a variant means finding and editing all of them.

Callers ask for a kind of thing, such as file storage, and get a ready object back. The choice and the setup stay inside the factory.

On this page: Creates the right variant, where Strategy is about using it.

In my projects:

- [japanese-vma: article factory](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Domain/Articles/Factories/ArticleFactory.php): A simple form: one place that builds a valid new article with its defaults. It does not choose between variants.

</details>

<details>
<summary><strong>Dependency injection</strong> (DI, DI container): A technique where a class receives the objects it depends on from outside instead of creating them itself.</summary>

A class that creates its own dependencies is welded to specific implementations, which cannot be swapped or faked.

Classes ask for interfaces in their constructors. A container, a registry of which class fulfils which interface, builds the objects and passes them in.

On this page: The usual replacement for hand-written singletons and for many factories.

In my projects:

- [japanese-vma: service provider](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Providers/RepositoryServiceProvider.php): Connects each interface to its implementation in one place.

</details>

<details>
<summary><strong>Singleton</strong> (Singleton pattern): An object of which a program creates exactly one instance, shared by everything that needs it.</summary>

Some things are wasteful or inconsistent when duplicated, such as a connection pool or loaded configuration.

In the classic form the class guards its own constructor and hands out one stored instance. In most frameworks a container does this instead, and the class stays ordinary.

On this page: Useful as a lifetime, risky as a global variable. There is one per process, not one per system.

In my projects:

- [japanese-vma: singleton bindings](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Providers/RepositoryServiceProvider.php): The container shares one instance of the article repository, among others; the class itself contains no singleton code.

</details>

<details>
<summary><strong>Service lifetime</strong> (Singleton, scoped, transient): The rule that says how long a container keeps an object before creating a new one.</summary>

Sharing an object for too long leaks one user's data into another's request; sharing too little wastes work.

Three choices are common: one for the whole process (singleton), one per request (scoped), or a new one every time (transient).

On this page: The modern way to get a shared instance. Request data belongs in a scoped object, never in a singleton.

In my projects:

- [japanese-vma: scoped context](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Providers/RepositoryServiceProvider.php): ActivitySourceContext is registered as scoped, because it describes the current request or job.

</details>

<details>
<summary><strong>Strategy</strong> (Strategy pattern): Several interchangeable classes that do the same job in different ways, with one chosen at runtime.</summary>

Without it a central if/else grows with every new case, and each addition risks breaking the others.

Every variant implements the same interface. Something selects one, by a key, a setting or by asking each variant whether it applies, and the caller runs it without knowing which it got.

On this page: Moves varying business rules, such as shipping prices, out of one large method.

</details>

<details>
<summary><strong>Observer</strong> (Observer pattern): An object announces that something happened, and every registered listener is told.</summary>

Calling each follow-up action directly makes the sender know about all of them.

Listeners register for an event. When it occurs, the sender calls each one through a common interface, normally inside the same process and often before the original call returns.

On this page: Separates an action from its side effects. Moving it onto a message broker changes its guarantees.

</details>

<details>
<summary><strong>Domain event</strong> (Event): A record that something meaningful happened in the business, named in the past tense, such as OrderPlaced.</summary>

It lets other parts of a system react without the sender calling them or knowing they exist.

The code that makes the change publishes the event with the relevant data. Handlers registered for that type then do their own work.

On this page: What observers listen for. An event that leaves the process needs reliable delivery, usually through an outbox.

In my projects:

- [japanese-vma: processing status event](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Application/Processing/Events/ProcessingStatusUpdated.php): Published when a processing state is written and pushed to subscribed browsers. Closer to a screen update than a business event, but the same publish-and-react idea.

</details>

<details>
<summary><strong>Message broker</strong> (Kafka, RabbitMQ): A separate server that accepts messages from programs and passes them on to the programs that subscribed.</summary>

Sender and receiver need not run at the same time, and one slow receiver does not hold up the sender.

The sender hands the message over and continues. The broker stores it and delivers it, commonly at least once, so duplicates and changes in order have to be expected.

On this page: Same idea as Observer, but across processes, with delivery, ordering and duplicates to handle.

</details>

<details>
<summary><strong>Transactional outbox</strong> (Outbox pattern): Saving outgoing messages in the same database transaction as the data change, and sending them afterwards.</summary>

Saving data and sending a message are two steps; a crash between them loses the message or announces something that never happened.

The change and a row describing the message are committed together. A separate job sends the unsent rows and marks them. A crash between those two steps sends a message again, so receivers must tolerate duplicates.

On this page: Closes the gap between saving an order and publishing its event.

</details>

<details>
<summary><strong>Idempotency</strong> (Idempotent): The property of an operation that has the same effect whether it runs once or several times.</summary>

Retries and brokers deliver things twice, and a customer should not be charged twice.

The receiver remembers the IDs it has handled, or the operation sets a final state instead of adding to the current one.

On this page: Needed wherever a call is retried or a message can arrive more than once.

</details>

<details>
<summary><strong>Builder</strong> (Builder pattern): An object that collects settings step by step and then produces a finished result.</summary>

A constructor with many optional values is hard to read, and two values are easily swapped.

Each method sets one named thing and returns the builder, so the calls read as a list. A final call checks the settings and creates the object.

On this page: Worth it when construction has steps or rules. Named arguments or an options object cover the simple case.

In my projects:

- [japanese-vma: article filter](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Infrastructure/Persistence/Readers/ArticleListFilterBuilder.php): Not a builder class itself: it uses Laravel's query builder, adding one condition per active filter before the query runs.

</details>

<details>
<summary><strong>Adapter</strong> (Adapter pattern): A layer that translates between an outside interface and the one the application expects.</summary>

When a vendor's field names and errors spread through the code, changing vendor means changing everything.

Calls to the outside go through one class, which converts requests, responses and errors to the application's own types. It works like a travel plug.

On this page: Changes an interface, where Decorator keeps it.

In my projects:

- [japanese-vma: PDF renderer](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Infrastructure/Pdf/DompdfPdfRenderer.php): Puts the Dompdf library behind the application's own PDF interface.

</details>

<details>
<summary><strong>Decorator</strong> (Decorator pattern): An object that wraps another one with the same interface and adds behaviour around each call.</summary>

Caching, logging and metrics would otherwise be mixed into the code that does the actual work.

The wrapper receives the original object, does its extra step and passes the call on. A cache may answer by itself instead. Because the interface is unchanged, callers notice nothing and wrappers can be stacked.

On this page: Adds caching, logging or metrics without touching the original service.

In my projects:

- [japanese-vma: cached statistics reader](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Infrastructure/Persistence/Readers/CachedCorpusStatsReader.php): Implements the same reader interface as the object it wraps and keeps the result for an hour.

</details>

<details>
<summary><strong>Middleware</strong> (Middleware pipeline): A step in a web framework's request pipeline that sees each request on the way in and the response on the way out.</summary>

Login checks, logging and similar work would otherwise be repeated in every endpoint.

Steps run in a fixed order. Each can change the request, pass it on, or answer it and stop.

On this page: Adds behaviour around a request, as a decorator does around an object, but as an ordered chain of steps.

In my projects:

- [japanese-vma: request logging](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Http/Middleware/LogRequest.php): Logs the request, masking fields with known sensitive names, then passes it on.
- [japanese-vma: admin check](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Http/Middleware/EnsureUserIsAdmin.php): Answers with 403 and stops when the user is not an admin.

</details>

<details>
<summary><strong>Chain of responsibility</strong>: A series of handlers through which a request passes until one of them deals with it or stops it.</summary>

The sender does not need to know which handler applies, and handlers can be added or reordered.

Each handler holds a reference to the next one and decides whether to act, pass the request on, or end the chain.

On this page: The closest classic pattern to middleware: each step decides whether the next one runs.

</details>

<details>
<summary><strong>CQRS</strong> (Command Query Responsibility Segregation): Using separate models for operations that change data (commands) and operations that read it (queries).</summary>

One model serving both grows awkward when screens need very different data from what the rules need.

In its lightest form, commands and queries are separate code paths over one database. Heavier forms add a read model or a second database.

On this page: Start with separate code over one database; add a second store only for a measured need.

In my projects:

- [japanese-vma: article list reader](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Infrastructure/Persistence/Readers/DatabaseArticleListReader.php): List reads go through their own reader instead of the repository, over the same database: the lightest form, on the query side only.

</details>

<details>
<summary><strong>Read model</strong> (Projection): Data arranged for one screen or question rather than for changing it safely.</summary>

Rebuilding a screen from many normalised tables on each view is slow and clumsy.

It can be a query that returns only the needed columns, a database view, or a separate copy kept up to date from events.

On this page: The query side of CQRS.

</details>

<details>
<summary><strong>Eventual consistency</strong>: A guarantee that copies of the same data will agree after a delay, not at once.</summary>

Updating every copy inside one request is slow and fails when any copy is unavailable.

The main store changes first and the others follow, often through messages. Until then a reader may see the old value.

On this page: The price of separate read and write databases, and of events sent through a broker.

</details>

<details>
<summary><strong>Circuit breaker</strong> (Circuit breaker pattern): A guard around a remote call that stops calling after repeated failures and tries again later.</summary>

A caller that keeps waiting for a dead service runs out of capacity and becomes the next failure.

Closed means calls pass and failures are counted. Open means calls fail at once. After a pause, half-open lets a few trial calls through: success closes it, failure opens it again.

On this page: The tenth pattern, and the only one that is purely about failure.

</details>

<details>
<summary><strong>Timeout</strong>: A limit on how long to wait for an answer before treating the call as failed.</summary>

Without one, a call to a stuck service can wait for minutes and hold its resources all that time.

The caller sets a limit and gives up when it passes. The other side may still have done the work, so the result is unknown rather than failed.

On this page: A breaker needs it: a call that never ends is never counted as a failure.

</details>

<details>
<summary><strong>Retry with backoff</strong> (Exponential backoff): Repeating a failed call after waiting a little longer each time.</summary>

Many failures pass within seconds, but retrying at once adds load to a service that is already struggling.

The wait grows after each failure up to a maximum number of attempts. The same call may then arrive twice, so the receiver must tolerate repeats.

On this page: Expects the next attempt to work; a circuit breaker assumes it will not. Retries should stop while the breaker is open.

In my projects:

- [japanese-vma: article processing job](https://github.com/av3000/japanese-vma/blob/master/processor-api/app/Application/Articles/Jobs/ProcessArticleContentJob.php): Three attempts, with growing waits between them.

</details>

<details>
<summary><strong>Fallback</strong>: What a system does instead when its first choice is unavailable.</summary>

Failing fast helps the server, but the user still needs an answer.

Common choices are showing older cached data, queueing the work for later, switching provider, or saying clearly that the feature is unavailable.

On this page: The decision a circuit breaker forces: what happens while it is open.

</details>

## Resources

- [10 Backend Design Pattern Laws of Senior Engineers and Architects](https://www.youtube.com/watch?v=b4IlyJSIlL0). By Cloud X Berry, 16 October 2026. Video, 14 minutes; the starting point for this page. The limits and comparisons are added from the references below.
- [CQRS](https://martinfowler.com/bliki/CQRS.html). By Martin Fowler, 14 July 2011.
- [Circuit Breaker](https://martinfowler.com/bliki/CircuitBreaker.html). By Martin Fowler, 6 March 2014.
- [Repository](https://martinfowler.com/eaaCatalog/repository.html). By Edward Hieatt and Rob Mee, 5 March 2003.
- Azure Architecture Center: [Circuit Breaker](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker), [CQRS](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs), [Publisher-Subscriber](https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber).
- [Choosing a testing strategy](https://learn.microsoft.com/en-us/ef/core/testing/choosing-a-testing-strategy). EF Core documentation, on repositories, mocks and real databases.
- [ASP.NET Core middleware](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/middleware/). On steps that stop a request.
- Refactoring.Guru: [Adapter](https://refactoring.guru/design-patterns/adapter), [Decorator](https://refactoring.guru/design-patterns/decorator), [Chain of Responsibility](https://refactoring.guru/design-patterns/chain-of-responsibility). How similar patterns differ.
- [Design patterns: a deep dive into common design patterns](https://dev.to/niharikaa/design-patterns-a-deep-dive-into-common-design-patterns-31b9). By Niharika Goulikar, 4 September 2024. DEV Community.

{/* Add related resources below. */}
