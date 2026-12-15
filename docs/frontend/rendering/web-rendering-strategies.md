---
title: Web rendering strategies
sidebar_label: Rendering strategies
description: A plain-language guide to seven ways of rendering a web page (CSR, SSR, SSG, ISR, islands, streaming and RSC), with community notes on where each one works or breaks.
---

Notes based on a LinkedIn post by Yangshun Tay and its comments; see [Resources](#resources).

## Two questions every strategy answers

Every way of putting a page on a screen answers the same pair of questions. At what point does the visitor **see** something, and at what point can they **use** it? A page that looks finished but ignores taps has answered only the first one. The strategies below differ mostly in how long the gap between the two lasts.

There is a second axis underneath: when the data is fetched. In client-side rendering the browser asks for it only after the JavaScript has loaded. With server rendering, streaming and server components the server asks as soon as a request comes in. With the static family it usually happens once, at build time.

### Whose CPU does the work

Waiting for data costs time, but turning components into HTML costs processor effort, and someone has to pay it. Each strategy picks one of three payers: the visitor's phone, your server, or your build machine. Rendering at build time is paid once. Rendering on the server is paid for every request. Rendering in the browser is paid by every visitor, on whatever hardware they own.

:::note[Community: Gabriel Lennon, Luka Abashidze]
The same choice shows up on the invoice. Gabriel Lennon moved work to an edge network (servers spread near users) and saw his bandwidth bill drop noticeably. Luka Abashidze, working on a server-rendered PHP site, found that caching the finished HTML helped more than any client-side tuning, and that deleting a script beat adding a framework.
:::

## The seven strategies at a glance

This table restates the chart that accompanies the post (infographic by GreatFrontEnd). It describes a first load on a phone.

| Strategy | Built ahead? | When data is fetched | First visible | Interactive | Typical fit |
| --- | --- | --- | --- | --- | --- |
| CSR | No, the CDN serves only an empty shell | In the browser, after the JavaScript loads | Late, at the same moment as interactive | At the very end of the load | Apps behind a login |
| SSR | No | On the server, per request | As soon as the HTML arrives | After the JavaScript loads and hydrates | Personalized public pages |
| SSG | Yes, data and HTML at build time | At build time | Early | After the JavaScript loads and hydrates | Docs and marketing pages |
| ISR | Yes, plus a background rebuild when stale | At build time, then again in the background | Early | After the JavaScript loads and hydrates | Large product catalogs |
| Islands | Yes | At build time | Early | Earliest of the seven | Blogs and content sites |
| Streaming | No | On the server, slow parts arrive later | Early, but only the shell | After the JavaScript loads and hydrates | Pages with slow data |
| RSC | No | On the server, inside each component | Soon after the request | A little sooner than SSR | Data-heavy React apps |

## Strategy by strategy

### CSR

Client-side rendering ships a nearly empty page plus a bundle of JavaScript. The browser has to download and run that code, ask for the data and only then build the screen, so the visitor stares at a blank page until the whole chain completes. The payoff comes afterwards: moving between pages is quick because only content is swapped.

:::note[Community: John Huang, Yangshun Tay]
John Huang objected that with the JavaScript already cached, a client-rendered app does not download it again. Yangshun Tay replied that the chart is explicitly about a first load. John Huang answered that this is exactly the difference: a server-rendered site treats every navigation as a first load, while a JavaScript app pays that cost once and later route changes are partial or nearly free.
:::

:::note[Community: Sahil Siddiqui]
Where CSR still wins: live, logged-in dashboards. Search engines never see those pages anyway, and fresh data overwrites any server-rendered snapshot almost immediately, so the work that matters happens after the first paint.
:::

### SSR

Server-side rendering builds the HTML for each request on the server, so content can be painted the moment it arrives. Reacting to input is a separate matter: the browser must still fetch the JavaScript and hydrate. Seeing happens much earlier than with CSR; using happens only a little earlier.

### SSG

Static site generation renders every page once, ahead of any request, and stores the resulting files on a CDN. Serving them is very fast and cheap. The cost is freshness: what visitors get is only as current as the most recent build.

:::note[Community: Nate Devereux]
Nate Devereux asked how this fits the push to be quoted by AI answer engines (the AEO and GEO acronyms in the vocabulary below). His bet was static HTML straight from a CDN, hydrating only where something truly must be interactive. Many crawlers read the first HTML response and may not run scripts, so content already present there is the safest.
:::

### ISR

Incremental static regeneration is static generation that maintains itself. Once a stored page has aged past its freshness window, the next visitor is still handed the old copy, and a new copy is produced behind the scenes for everyone after them. That suits catalogs with too many pages to rebuild in one go.

:::note[Community: Eduardo Mota]
Eduardo Mota proposed a third interview question to sit beside the two above: what triggers a refresh? A timer can leave outdated data on screen until the window runs out, an old price for example. Regenerating a page at the moment its data changes keeps it both static and correct, and he argued that choice matters more than picking SSG over ISR.
:::

### Islands

An islands page is ordinary HTML dotted with a few interactive widgets. Only those widgets bring their own JavaScript and hydrate, and the rest costs the browser nothing. In the chart it becomes interactive earliest of all seven, because it ships the least code.

:::note[Community: Md Shahidul Islam]
Md Shahidul Islam pointed out that small-business sites fit this well: keep the page almost entirely static and spend JavaScript only on the one or two parts people interact with. Visitors on weak phones then see the content immediately.
:::

### Streaming

Streaming is server rendering that refuses to be held up by its slowest query. The server flushes the outer shell immediately, then sends each slower section down the same connection once its data is ready. The visitor gets something useful early instead of a blank screen caused by one sluggish call.

:::note[Community: Muhammad Abdullah]
Muhammad Abdullah described the trap of plain SSR: content shows early, yet taps lag because hydration keeps the browser busy. His answer was to pair streaming with server components, which delivers the shell first and leaves less JavaScript to run. He also asked when static generation is still the better pick.
:::

:::note[Community: Akash Kaintura, Ariel Franco Ferreira]
Rendering on every request moves your scaling limit. Akash Kaintura noted that static pages are bounded by CDN bandwidth, while streaming and server components lean on live data, so a traffic spike runs into database connection limits and server memory instead. Ariel Franco Ferreira added that islands, streaming and RSC are not a ladder from worse to better but different answers to who pays for hydration, and that ISR and streaming push their complexity into caching and error handling.
:::

### RSC

React Server Components let some components run exclusively on the server, reading their own data while they render. That code is never sent to the browser, and only components marked as client components get bundled and hydrated. The React library itself must still be downloaded, so the real saving varies from one application to the next.

## Beyond the seven

The chart stops at seven, but hydration is not the only way to make server HTML interactive. Resumability avoids it entirely: the server writes enough state into the HTML that the browser can pick up where the server stopped, loading a handler's code only when someone first touches that part of the page. Qwik is the framework built around the idea.

:::note[Community: Vahid Aslani, Yangshun Tay]
Vahid Aslani suggested resumability as an eighth strategy. Yangshun Tay replied that Qwik is not widely used but the idea stands, and that it was left out simply for lack of space.
:::

## Mixing strategies

These are not exclusive options. Streaming and RSC are commonly combined, and one application can use several at once: static generation for the docs, server rendering for search results, client rendering for the dashboard.

:::note[Community: ENOW AIME]
ENOW AIME chooses per route rather than per app: static or ISR for marketing and catalog pages, streaming for logged-in pages. In this view RSC moves the dividing line inside a single page, between what stays on the server and what the browser runs.
:::

## Common misconceptions

**Server-rendered means interactive.** It does not. SSR makes content appear sooner, but the page needs the same JavaScript as a client-rendered one and becomes usable only slightly sooner. A page that appears ready yet ignores clicks is usually cured by sending less JavaScript.

**Hydration is free.** To make the page interactive, the browser runs your components again over HTML that is already on screen. With plain SSR the whole page is effectively rendered twice, once on the server and once on the visitor's device. Islands and RSC shrink that second pass.

**The chart shows everything about speed.** It shows a first load. Repeat visits are different: once the JavaScript sits in the browser cache, there is nothing to download the next time, so the load bars shrink or vanish. A client-rendered app then pays mostly for fetching data, and a server-rendered page still re-runs hydration on each full load. Which is better depends on how many of your visits are first visits.

:::note[Community: Jen Johns John, Maxime Martin, Toluwani Bakare]
Test on the phones your users actually own. Jen Johns John had a page that scored well in lab tests on a laptop yet felt sluggish on a budget phone over a mobile connection, and trimming client JavaScript helped more than changing strategy. Maxime Martin made the mechanism clear: fast HTML does not help if hydrating it keeps a mid-range phone busy, since input waits until that script work finishes. Toluwani Bakare summed it up as fitting the strategy to the devices you really serve.
:::

:::note[Community: Hind Elgarousha, Luka Abashidze, Taisiia Al, Jen Johns John]
Less JavaScript beats a new strategy. Hind Elgarousha found that shipping less code improved things more than switching approaches, while the server and client component boundary stayed the hard part. Luka Abashidze, Taisiia Al and Jen Johns John made similar points in their own comments.
:::

:::note[Community: Shubham Suri, Janas Khan]
Third-party scripts often hurt more than the framework. Shubham Suri observed that chat widgets, analytics and tag managers bolted on after launch are often what slows interaction the most. Janas Khan described WordPress sites where several plugins each add their own hydration after the HTML has painted, widening the gap between looking ready and being ready.
:::

## Vocabulary

<details>
<summary><strong>Yangshun Tay</strong>: An AI frontend engineer at GreatFrontEnd, formerly a Staff Engineer at Meta, who created Docusaurus 2 and the Blind 75 list.</summary>

In this post: He wrote the LinkedIn post this page is based on. In the comments he replies to John Huang that the chart is a first load, and tells Vahid Aslani that Qwik was left out because he ran out of space.

</details>

<details>
<summary><strong>GreatFrontEnd</strong> (GFE): A frontend engineering education and interview-preparation website (greatfrontend.com).</summary>

In this post: GreatFrontEnd made the "7 ways to render a web page" chart attached to the post. Yangshun Tay says in a reply that he should add it to the GreatFrontEnd website.

</details>

<details>
<summary><strong>CSR</strong> (Client-side rendering): Client-side rendering: the browser downloads JavaScript and that code builds the page's content on the visitor's device.</summary>

The server stays simple and moving between pages afterwards is quick, but nothing useful shows until the code has loaded and run.

The server sends an almost empty HTML shell plus a JavaScript bundle (the packaged code). The browser runs it, asks an API for the data, then creates the page's elements. Later navigation swaps content in place without reloading the whole page.

In this post: The post's first strategy: the browser first downloads the JavaScript, then requests the data, then draws the page, leaving the screen empty until every step is complete. The chart labels it "for apps behind a login", and commenter Sahil Siddiqui says live dashboards are where it still wins.

</details>

<details>
<summary><strong>SSR</strong> (Server-side rendering): Server-side rendering: producing a page's HTML on the server for each request, so the browser receives finished content instead of an empty shell.</summary>

Content appears sooner than with client-side rendering, and search engines and slow devices get real HTML to work with.

When a request arrives, the server runs the page's components, fetches the data they need and writes out the HTML. The browser shows it straight away, then downloads the JavaScript and hydrates it so the page can respond to clicks.

In this post: The post's second strategy: the content shows earlier, but the JavaScript must still arrive and hydrate, so the page becomes usable only slightly sooner than with CSR. Commenters Jen Johns John, Maxime Martin and Toluwani Bakare describe SSR pages that look ready but ignore taps on phones.

</details>

<details>
<summary><strong>Hydration</strong>: The step where JavaScript in the browser attaches itself to HTML that was already rendered on the server, making it interactive.</summary>

Without it, server-rendered HTML would look finished but ignore clicks; rebuilding the page from scratch would throw away the server's work.

The browser runs the same components again, with the same data, but instead of creating new elements it adopts the existing ones and wires up their event handlers (the code that reacts to clicks). That second run is CPU work on the visitor's device.

In this post: The post says hydration means the browser runs your components again, so with SSR the whole page is rendered twice, and that islands and RSC cut this down. Several commenters point to hydration as the reason a page can be visible long before it is usable.

</details>

<details>
<summary><strong>SSG</strong> (Static site generation, Static rendering): Static site generation: building every page's HTML ahead of time and serving those stored files to all visitors.</summary>

Pages need no work per request, so they load very fast and cost little to host, at the price of content that is only as fresh as the last build.

A build step renders each page once to an HTML file and uploads the files to a CDN (a network of servers near visitors). A request just receives the ready file. To change the content you must build and publish again.

In this post: The post's third strategy: pages are produced ahead of any visit and delivered from a CDN, which makes them very fast but no fresher than the latest build. The chart labels it "for docs and marketing pages", and Nate Devereux suggests static HTML from a CDN for AEO/GEO.

</details>

<details>
<summary><strong>Build time</strong> (Build step): The period when a project is compiled and packaged, before any visitor has requested anything.</summary>

Work done here is paid for once by the build machine instead of again for every visitor.

A build command runs on a developer's computer or on an automated build server. It compiles the code and, for static strategies, renders pages to HTML files. The output is then uploaded to hosting.

In this post: In the chart, the bars to the left of "Page requested" are build-time work (SSG, ISR and Islands). The post says each strategy chooses whose CPU does the rendering: the user's phone, the server, or the build machine.

</details>

<details>
<summary><strong>CDN</strong> (Content Delivery Network): A Content Delivery Network: a worldwide set of caching servers in front of a website that serve its files from a location near each visitor.</summary>

Fetching every file from one distant server is slow and puts all the load on it.

The first request for a file reaches the original server, and the CDN keeps a copy. Later visitors get that copy from the nearest location, which is both closer and spares the origin.

In this post: In the post, SSG pages are served from a CDN. In the chart, CSR gets only its shell from the CDN, while SSG, ISR and Islands are served from it. Akash Kaintura notes that streaming SSR and RSC move the bottleneck from CDN bandwidth back to the backend.

</details>

<details>
<summary><strong>ISR</strong> (Incremental Static Regeneration): Incremental Static Regeneration: static pages that rebuild themselves in the background after they become stale, instead of waiting for a full site rebuild.</summary>

Plain static generation goes out of date until the next build, which is painful for sites with many pages that change often.

Each page is served from storage together with a freshness window. Once the window has passed, the next visitor still gets the stored page while a new version is generated behind the scenes. Later visitors then get the new one.

In this post: The post's fourth strategy: once a page has gone stale, a single visitor is still served the outdated copy while its replacement is generated behind the scenes. The chart annotates it "Rebuild if stale, for the next visitor" and Eduardo Mota asks who invalidates the cache.

</details>

<details>
<summary><strong>Stale-while-revalidate</strong> (SWR): A caching rule that serves the stored, possibly outdated copy immediately and refreshes it in the background for the next request.</summary>

Waiting for fresh data on every request is slow, while never refreshing serves wrong data.

A cache entry that has passed its freshness time is called stale. Instead of making the visitor wait, the cache returns the stale copy at once and starts fetching a new copy. The next visitor gets the refreshed one, so users never wait for the refresh.

In this post: The post describes this behaviour for ISR without naming it: a visitor is still served the old copy while the replacement is generated in the background.

</details>

<details>
<summary><strong>Islands architecture</strong> (Islands, Partial hydration): Building a page as mostly static HTML with small interactive widgets (islands) that each load and hydrate their own JavaScript.</summary>

Most of a content page never needs scripting, so shipping JavaScript for the whole page wastes download and CPU time, especially on slow phones.

The page is rendered to plain HTML ahead of time. Only the components marked as interactive, such as a search box or a booking form, get their own code and hydrate. The rest stays as inert HTML and costs the browser nothing.

In this post: The post's fifth strategy: the page is plain static HTML, and JavaScript is loaded solely for the interactive widgets. The chart annotates it "Only the islands hydrate" and shows it as the earliest to become interactive of the seven. Md Shahidul Islam suggests it for business sites with a booking form or chat widget.

</details>

<details>
<summary><strong>Streaming SSR</strong> (Streaming, HTML streaming): Server-side rendering that sends the page in pieces as they become ready, instead of waiting for all of it.</summary>

In plain SSR one slow database query holds back the entire page, so the visitor sees nothing until the slowest part finishes.

The server first sends the shell (header, layout and anything already known). Sections that depend on slow data are replaced by placeholders. When their data arrives, the server sends those chunks over the same connection and the browser fills them in.

In this post: The post's sixth strategy: the shell of the page is sent immediately, and the slow sections are delivered as they finish. Muhammad Abdullah pairs streaming with RSC (shell first, less JavaScript), and ENOW AIME uses it for logged-in pages.

</details>

<details>
<summary><strong>React Server Components</strong> (RSC, Server Components): A React feature where some components run only on the server, fetch their own data there, and send finished output instead of their code to the browser.</summary>

In a normal React app every component's JavaScript is downloaded and run in the browser, even for parts that never change after loading.

Server components run on the server and can read databases directly, and their code never ships to the browser. Only components marked as client components are bundled and hydrated. The server streams the result so the browser can merge it into the page.

In this post: The post's seventh strategy: components fetch their own data on the server and only client components hydrate, though the React library must still be downloaded, so the savings depend on the app. Hind Elgarousha says she is not yet at ease deciding where the server/client boundary belongs, and ENOW AIME likes that RSC puts that boundary inside a page.

</details>

<details>
<summary><strong>React</strong>: A JavaScript library for building user interfaces out of components: functions that take data and return what the screen should show.</summary>

It lets a team describe a screen as reusable pieces that update when data changes, instead of editing the page by hand.

In this post: Hydration and RSC in the post are React ideas. The post cautions that with RSC the React library must still be downloaded, so the saving varies by application.

</details>

<details>
<summary><strong>Client component</strong> (use client): In React Server Components, a component that is bundled and sent to the browser, where it runs and can use state and event handlers.</summary>

Interactive behaviour needs code on the visitor's device, but only the interactive parts should pay for that.

A developer marks a file with the 'use client' directive (a line at the top that declares the boundary). That component and everything it imports go into the JavaScript bundle and get hydrated. Components without the mark stay on the server.

In this post: The post and chart say only the client components hydrate in RSC. Hind Elgarousha says she is still learning where the line between server and client components should go in Next.js.

</details>

<details>
<summary><strong>Time to interactive</strong> (TTI, Interactivity, usable): The moment a page is not only visible but responds reliably to clicks and taps.</summary>

A page that looks ready but ignores input feels broken, so visibility alone is a misleading measure of speed.

After the HTML shows, the browser must download the JavaScript, run it and attach event handlers. Until that finishes, taps are ignored or delayed. Reducing the amount of JavaScript is the most direct way to bring this moment forward.

In this post: The post frames every strategy as a pair of questions: when the user first sees content, and when they can first act on it. The chart marks "Interactive" separately from "Visible", and the post adds that a page which seems ready but ignores clicks is usually helped most by shipping less JavaScript.

</details>

<details>
<summary><strong>Main thread</strong>: The single thread in a browser tab that runs JavaScript and also handles clicks, scrolling and drawing the page.</summary>

Because one thread does all of this, a long-running script leaves the page unable to react until it finishes.

The browser works through tasks one at a time. If hydration is one big task, a tap is queued until it ends, and a slower phone CPU makes the task longer. Shipping less JavaScript or splitting work into smaller tasks keeps the thread free.

In this post: Muhammad Abdullah says SSR can win on when users see content and lose on when they can use it if hydration blocks the main thread. Maxime Martin says heavy hydration on a mid-range phone ties it up and delays clicks.

</details>

<details>
<summary><strong>Third-party script</strong> (Third-party scripts, Third-party JavaScript): JavaScript from another company that a site adds to its pages, such as chat widgets, analytics and tracking tags.</summary>

They add features cheaply, but they run in the visitor's browser next to your own code and add download and CPU cost you do not control.

One script tag can pull in more scripts, attach listeners and run timers on the main thread. They are often added after launch by people other than the developers, and are rarely reviewed again. Auditing means listing them and removing or delaying the ones that are not worth the cost.

In this post: Shubham Suri says that, most of the time, chat widgets, analytics and tracking tags delay clicks more than the framework does. Janas Khan describes WordPress audits where a chat widget, a slider and a review app each hydrate after fast HTML has loaded.

</details>

<details>
<summary><strong>Next.js</strong> (Next): A React framework for building websites that adds routing, server rendering, static generation and caching on top of React.</summary>

In this post: Hind Elgarousha says she is still working out how to split server and client components in Next.js, and ENOW AIME describes choosing a strategy per route in Next.js work.

</details>

<details>
<summary><strong>WordPress</strong>: The most widely used content management system for websites: pages are edited in an admin interface and extended with themes and plugins.</summary>

In this post: Janas Khan says hydration is where most WordPress speed audits really end up: the HTML arrives quickly, widgets hydrate afterwards, and the page can be seen long before it can be used.

</details>

<details>
<summary><strong>Resumability</strong>: A way to make a server-rendered page interactive without hydration, by letting the browser continue from where the server stopped.</summary>

Hydration repeats work the server already did, which costs CPU time on the visitor's device before the page can respond.

The server writes enough state into the HTML (the current data and where each click handler lives) that the browser does not need to run the components again. A handler's code is downloaded only when the user first interacts with that part of the page.

In this post: Vahid Aslani suggests resumability as a fun eighth strategy that skips hydration completely. Yangshun Tay replies that the idea is there even though it is not used much, and that he ran out of space.

</details>

<details>
<summary><strong>Qwik</strong>: A JavaScript web framework built around resumability instead of hydration.</summary>

In this post: Vahid Aslani names Qwik as the example of resumability and asks whether it was left out because it sees hardly any production use. Yangshun Tay answers that it is not used much but the idea stands.

</details>

<details>
<summary><strong>Connection pool</strong> (Database connection pool): A fixed set of already-open database connections that requests share instead of each opening its own.</summary>

Opening a database connection is slow, and a database accepts only a limited number at once, so too many simultaneous requests can exhaust it.

The application borrows a connection from the pool, runs its query and returns it. When all connections are in use, further requests wait or fail. A sudden burst of traffic therefore hits this limit before most others.

In this post: Akash Kaintura says that going from static or ISR pages to streaming SSR and RSC ties rendering to live data on every request, so the bottleneck shifts from CDN bandwidth to database connection pool limits and memory under burst traffic.

</details>

<details>
<summary><strong>Cache invalidation</strong> (Invalidating the cache): Deciding when a stored copy of a page or data is out of date and must be discarded or refreshed.</summary>

A cache makes things fast, but a copy that is never refreshed shows wrong data, and one that is cleared too often loses the speedup.

There are two common approaches. With time-based expiry, the copy is kept for a set number of seconds and then refreshed, which is simple but can serve outdated data until it expires. With event-based invalidation, the copy is refreshed when the underlying data changes.

In this post: Eduardo Mota proposes a third interview question, who invalidates the cache: with ISR on a timer, an outdated price stays visible until the window runs out. He says this choice usually matters more than SSG versus ISR itself.

</details>

<details>
<summary><strong>On-demand revalidation</strong> (On-demand ISR): Refreshing a specific stored page right after its data changes, triggered by code, rather than waiting for a timer to expire.</summary>

Timer-based refresh either shows outdated content until the timer runs out or rebuilds pages that did not change.

When data is saved, such as a price update, the application calls the framework to mark the affected pages as stale. The next request regenerates them. The pages stay static and are rebuilt only when needed.

In this post: Eduardo Mota says that refreshing a page at the moment of the write that altered its data leaves it static yet accurate, which a timer-based ISR cannot promise.

</details>

<details>
<summary><strong>AEO / GEO</strong> (Answer Engine Optimization, Generative Engine Optimization): Making content easy for AI answer engines (chat assistants and AI search) to find and cite, as SEO does for classic search engines.</summary>

More questions are answered directly by AI, so content those systems cannot read or trust does not get cited.

Many crawlers read the HTML a server returns and may not run JavaScript, so content that is already in that first HTML is the safest. Clear, well-structured text makes it easier for the engine to quote.

In this post: Nate Devereux asks how to handle the craving for AEO/GEO and thinks static HTML served via a CDN, hydrating only if you must, is the best bet.

</details>

<details>
<summary><strong>Edge</strong> (Edge computing, Edge network): Running code or serving content from many servers spread around the world, close to users, instead of from one central data centre.</summary>

Distance adds delay, and a single central server has to absorb all the traffic.

A provider operates many small locations. Each request is handled at the nearest one, which can return cached responses or run small functions. A CDN is the oldest form of this idea.

In this post: Gabriel Lennon says the post's whose-CPU framing also applies to cost: moving work to the edge with Cloudflare cut his app's traffic a lot.

</details>

<details>
<summary><strong>Cloudflare</strong>: A company that runs a global network offering CDN, security and edge computing services.</summary>

In this post: Gabriel Lennon names Cloudflare as the service he used to move work to the edge, which cut his app's traffic a lot.

</details>

<details>
<summary><strong>Lighthouse</strong> (Chrome Lighthouse): An automated auditing tool built into Chrome that tests a page and scores its performance, accessibility and more.</summary>

In this post: Jen Johns John says an SSR marketing page scored well in Lighthouse on a laptop yet felt broken on a cheap phone over 4G, and that cutting client JavaScript fixed it.

</details>

## Resources

- [Web rendering strategies, simply explained](https://www.linkedin.com/posts/yangshun_web-rendering-strategies-simply-explained-share-7537869442609938432-8XJ1/). By Yangshun Tay, 13 December 2026. LinkedIn post; infographic by [GreatFrontEnd](https://www.greatfrontend.com); community notes from 35 of 37 comments.

{/* Add related resources below. */}
