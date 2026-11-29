# Bookora — Handoff P2 chính thức · Owner-accepted Performance Exceptions

Cập nhật 17:45 29/11/2026 (Asia/Saigon). Authority: Master Spec, Prompt2, Recovery Continuation, Owner G1 waiver, explicit OWNER DECISION — FINAL PERFORMANCE WAIVER & P2 TECHNICAL CLOSURE và yêu cầu AI Phase Final UI/UX Hotfix mới nhất trong chat. Đây là handoff chính thức duy nhất; mọi snapshot/evidence trước đó giữ nguyên.

## 1. Final verdict và G0–G4

**DONE — TECHNICALLY VERIFIED WITH OWNER-ACCEPTED PERFORMANCE EXCEPTIONS**

**Owner đã manual test và chấp nhận chức năng, chất lượng AI, tốc độ phản hồi thực tế và Checkout theo yêu cầu mới nhất. UI HOTFIX DONE (VERIFIED); chỉ pending Owner kiểm tra trực quan cuối FIX-01/FIX-02/FIX-03 tại§10.** Hai ngoại lệ performance được Owner chấp nhận vẫn là numeric FAIL; không yêu cầu nghiệm thu lại các hạng mục đã chấp nhận.

Vòng performance cuối đã hoàn thành đúng một lần, đủ12mode artifacts/two fixed passes và65.320measured HTTP,0unexpected HTTP errors. Exact Search PASS; đúng hai comparisons Checkout preview p95 vẫn numeric FAIL. Owner đã review Handoff NO-GO và chấp nhận riêng observed latency của hai comparisons này cho phạm vi đồ án hiện tại. Không đổi số liệu, dung sai, sample, aggregation hoặc verdict đo; không chạy thêm benchmark/test suites/inference và không sửa source trong lượt closure này.

| Gate | Trạng thái |
|---|---|
| G0 | PASS: baseline pushedP1 đã tái sử dụng, audit source +18raw modes cũ + frozen32catalog + current integrity. |
| G1 | GO theo frozen numeric/safety evidence và explicit Owner waiver riêng independent acceptance Recovery§3.3. Không có independent validation mới. |
| G2 | PASS: native32Related+36Personal parity;96ON+96OFF Search;84filter/sort; API/ACL/freshness/races/faults actual. |
| G3 | Technical closure **WITH OWNER-ACCEPTED PERFORMANCE EXCEPTIONS**. Hai Checkout comparisons vẫn **numeric FAIL**; Owner chấp nhận ngoại lệ đúng hai comparisons tại bảng dưới. B01–B16,5viewports và protected correctness/functional/runtime evidence đã đạt, không được waive. |
| G4 | PASS technical closure theo evidence đã có, owned-resource cleanup và explicit Owner waiver. Lượt FE UI hotfix mới: runtime/CDP,49targeted tests/7files,typecheck,build PASS; chỉ pending Owner kiểm tra cuối3UI. Evidence chi tiết tại§10. |

P1 vẫn VERIFIED + OWNER ACCEPTED. BE HEAD b782b5cd6a94fb97fcd21d88af520b52380cbf45; FE HEAD d95ec0a430b7ee8b3cbb7c9dbd47dc3e0473b443. Owner acceptance mới nhất được ghi đúng phạm vi ở trên; chưa nhận acceptance cuối3UI. Không commit/push/deploy hoặc sửa Owner .env. Cấu hình OFF/defaultfalse là ghi nhận lịch sử phiên VERIFY trước; hướng dẫn Owner tại§6 giữ để tham khảo, không yêu cầu bật lại cấu hình đang chạy.

Evidence: [final acceptance summary](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/final-acceptance-summary.json), [final performance analysis](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/final-benchmark-analysis.json), [handoff NO-GO trước hotfix](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/Handoff-NOGO-before-hotfix.md).

### Explicit Owner performance waiver

Owner chấp nhận **chỉ** hai exceptions sau; không chuyển FAIL thành PASS:

| Comparison | Baseline P95ms | P2 P95ms | Delta ms | Dung sai gốc ms | Numeric verdict | Owner disposition |
|---|---:|---:|---:|---:|---|---|
| A→B Checkout c5 | 36.6018 | 56.0151 | +19.4133 | 10 | **FAIL — giữ nguyên** | Accepted performance exception |
| AO→E Checkout c1 | 41.0010 | 60.2853 | +19.2843 | 10 | **FAIL — giữ nguyên** | Accepted performance exception |

Owner xác nhận đã biết cả hai vượt dung sai gốc10ms, nguyên nhân chưa chắc chắn và Checkout có giới hạn số mẫu. Checkout có n10measured/mode/concurrency trong vòng cuối; p95 theo protocol làmaximum củaall10. Mức latency quan sát được được Owner chấp nhận cho phạm vi đồ án hiện tại.

**Không waive correctness, security, business logic hoặc functional regression; không waive comparison khác.** Waiver G1 về independent acceptance vẫn là quyết định riêng, không tạo independent validation. Các giới hạn RH10/RH03/RH04/RH11 giữ nguyên.

Tại lượt performance-waiver closure, source giữ nguyên và không chạy test suites mới. Yêu cầu tiếp theo của Owner chỉ mở3FE UI fixes và targeted verification tại§10; không tuning AI/đổi model/threshold/representation, không recovery hoặc benchmark mới. Raw artifacts và final-acceptance-summary.json/final-benchmark-analysis.json vẫn phản ánh kết luận NO-GO/numeric FAIL tại thời điểm VERIFY. Owner acceptance không viết lại lịch sử.

[Owner performance waiver](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/owner-performance-waiver-20261129/owner-performance-waiver.json); [snapshot Handoff NO-GO ngay trước waiver](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/owner-performance-waiver-20261129/Handoff-before-owner-performance-waiver.md).

## 2. PREFLIGHT, reuse và diagnosis

Đã đọc toàn bộ Master Spec, Prompt2, Recovery, Owner waiver và handoff hiện tại; reuse source P2, model/vectors/scripts/baseline/evidence, không triển khai lại hay mở quality POC/Recovery. S01–S13/source audit và G0 baseline ở Recovery giữ hiệu lực đối với phần không đổi; final corpus/parity/runtime/browser đã chạy mới.

Catalog thực tế32public products, gồm non-book và metadata có sẵn của Owner. QA clone bookora_ai_p2_final_qa_20261129 qua pg_dump/pg_restore stream; không dump private data ra file và không ghi Owner DB. Final read-only transaction xác nhận32/32fingerprints khớp. Synthetic QA Wishlist/Orders/Users chỉ materialize frozen facts, không hardcode demo trong production.

Hardware preflight: Windows10.0.26200, Node22.22.2, Intel Core i5-10210U,8logical CPUs,8.395GB RAM. RAM/CPU/RSS thực của từng performance phase nằm trong raw artifacts; không dùng số free RAM preflight cũ làm số đo cuối. Owner processes được để chạy; PIDs có thể đổi theo watcher, không khẳng định unchanged.

Trước mọi benchmark mới đã parse/audit đủ18raw mode files cũ, kiểm tra quantile/samples/chronology và source diff. T03 không thêm SQL hoặc hydration. Native Exact/identifier có0projection/index/query/document work; fixed-phase SQL count là23queries/request và23SQLhashes giống nhau ởA/C,c1/c5. Per-request SQL attribution qua async pool không đáng tin nên đã loại khỏi kết luận, dùng global bounded-phase counters riêng.

Source tìm thấy provenance vẫn tạo lexical maps/sets khi hybridIds null/undefined, dù bắt buộc KEYWORD. Hotfix guard chỉ bỏ phần tính dư này. Microcost khoảng1.4–1.54µs/request, **không đủ bằng chứng quy15ms lịch sử cho source này**. Regression2/2FAIL trước sửa;11/11metadata tests PASS sau sửa.

Vấn đề phương pháp: sampler cũ warm10ởc1 trước đo c5; công thức parity coi1và5 giống nhau nên không thực sự đảo thứ tự; n50có tail/startup instability cảP1/P2. Diagnostic ABBA cố định cho thấy warm cùngc5 hạ tails ở cả4runs. Đây là căn cứ hiệu chỉnh method, không phải proof GC một mình gây regression. Diagnostic harness lần đầu thiếu await giữ như invalid evidence; corrected fixed ABBA và oldFAIL đều giữ.

Baseline A/AO là pushedP1 compiled599JS/JSON; P2 compiled610files riêng archive, không build đè Owner dist. Model giữ Xenova/multilingual-e5-small@761b726dd34fb83930e26aab4e9ac3899aa1fa78, MIT,q8CPU384d,mean/L2,512tokens,allocated-e5-v1; Transformers.js3.8.1/ORT1.21.0. Reuse verified offline cache; không download/đổi model/document/Search0.845.

GitNexus impact trước sửa listProductPage: LOW,2direct callers StorefrontCatalogService.list và PostgreSQL newest suite, controller transitive; indexed process0 không được coi là regression proof. ClientLayout.vue LOW/indexed0, manual trace client routes/history/Rec; Header LOW,2direct layout dependents ClientLayout và CustomerAccountLayout. Không sửa Auth store/router hoặc protected BE business paths.

Evidence: [preflight/preservation](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/preflight-preservation.json), [18mode audit](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/audit-18-prior-modes.json), [diagnosis/hotfix](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/diagnosis-and-hotfix.json), [SQL parity](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/sql-count-parity.json), [source/catalog lock](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/final-performance-source-lock.json).

## 3. Decision Lock, T01–T03 và exact source scope

| Lock | Kết quả |
|---|---|
| DL01 | Một P1 model/index; OR ownership, independent flags. Native1load/ON,0/OFF. |
| DL02 | Search model/document/threshold0.845/semantic algorithm giữ nguyên;96+96+84replay PASS. Exact fast-path chỉ đổi provenance allocation. |
| DL03 | Suggestions giữ SQL path,0inference trong mọi measured phase. |
| DL04 | Owner-approved frozen R1: legacyTop3-only,minCos.84,margin.01,max3, không outsider. |
| DL05 | Home conditional max5, đúng slot, DB-only Customer/guest viewed thực đã browser-verified. |
| DL06 | Purchase5/wishlist3/view1,max-per-product; COMPLETED+PAID only, actor facts/exclusions. |
| DL07 | Public/private separation, scoped keys/abort/logout/A→B actual delayed response PASS. |
| DL08 | Fewer/empty/error/model unavailable không padding bestseller; actual fault/browser PASS. |
| DL09 | Không schema/migration/tracking/profile persistence mới. |
| DL10 | Shared committed fingerprint repair, volatile no-reembed/current hydration/race proofs PASS. |
| DL11 | Không dependency/lockfile/infra/external inference/AI server mới. |
| DL12 | Reuse Client Green BookSection/ProductCard/Related; mini truthful Search UI,5viewports PASS. |
| DL13 | Technical closure theo exact status ở§1 và explicit Owner performance waiver. Hai numeric FAIL giữ nguyên; correctness/security/business/functional gates không được miễn. Owner đã chấp nhận AI/Checkout; chỉ pending final visual acceptance3UI. |

T01: Search flag chỉ điều khiển Search; Rec flag chỉ Related/Personal. T02: direct Detail và Home DB-only có thể init shared index không Search trước; cold legacy/empty → meaningful re-entry ready. T03: final filtered membership/order provenance và current idle query-key UI attribution; full corpus/filter/runtime/rapid browser proofs PASS.

Các thay đổi của lượt performance hotfix trước (giữ nguyên làm lịch sử;3FE UI fixes mới tại§10):

| File | Mục đích và verification |
|---|---|
| BE src/modules/storefront-catalog/storefront-catalog.repository.ts | listProductPage bỏ maps/sets provenance khi hybridIds null/undefined; không thêm SQL/filter/sort/rank/hydration. Red/green và full Search replay. |
| BE src/modules/storefront-catalog/search-mode-fast-path.spec.ts |2meaningful regression cases null/undefined, getter access và unchanged query count; full1051PASS. |
| FE src/layouts/ClientLayout.vue | Fresh public visitor no-hint/idle/error-free được resolve guest; giữ hinted/pending/error/authenticated state. Sửa actual guest view history/Rec không chạy do auth UNKNOWN. |
| FE src/layouts/ClientLayout.guest-auth.test.ts |5states regression: fresh, hinted, bootstrapping, failed, authenticated. Before1FAIL/4PASS; after related31/31PASS; full1231PASS. |
| FE src/components/client/layout/ClientHeader.vue | Navigation wrap ở1024px để không đè branch selector; final actual geometry/dropdown/keyboard5widths PASS. |

Toàn bộ P2 source integration trước đó được giữ: BE config/ai.config.ts,env.keys.ts và3env examples; ai.types.ts,ai-catalog.repository.ts,embedding.service.ts,semantic-search.service.ts,ai.module.ts,ai-recommendation.service.ts,recommendation-ranking.ts; storefront-catalog repository/service/module/DTO; recommendations controller/DTO/repository/service/module vàapp.module.ts. FE recommendations feature/lifecycle/query keys, main.ts, WishlistButton.vue, BookSection.vue,HomePage.vue,storefront-api.ts,use-search-recognition.ts,ClientHeader.vue,BookListPage.vue và related tests. Docs/Swagger/generated API/Zod chỉ2new endpoints +optional Search metadata.

Exact changed/untracked paths cả2repos có nguyên trong final Git status ở§9. Không đổi package/lock/schema/migration hoặc nghiệp vụ Auth/ACL/Cart/BuyNow/Checkout/shipping/payment/coupon/FlashSale/Membership/Support/Admin revenue. Checkout/Cart/Auth/Authorization BE diff so pushedP1 rỗng, xác nhận trong checkout-final-audit.json.

## 4. G1 frozen quality, waiver, parity và Search replay

Owner miễn riêng independent acceptance Recovery§3.3, chấp nhận bounded same-catalog32 của Related R1 và Personal limitations. Không phải untouched-heldout, labels chưa được Owner review độc lập. Không có independent validation mới. Waiver G1 trước đó không miễn numeric/safety gates; waiver performance mới tại§1 chỉ chấp nhận đúng hai Checkout exceptions, không sửa evidence hoặc miễn safety/correctness.

Frozen protocol SHA256 799c4872882de6b0e615054f23d9156fa905b912cc993336435f8b242bd1b2fe. Related R1 minCos.84/margin.01/legacyTop3-only là explicit Owner amendment. Personal normalized aggregate5/3/1 +per-source cosine.86 AND informative evidence theo đúng frozen token/category/author protocol; không đổi representation, label, threshold hoặc ranking.

| Quality evidence giữ nguyên | Kết quả |
|---|---|
| Related old16 exposed repeats | NDCG@3 .643477→.694995 (Δ.051518); P@3 .541667 giữ;6improved/0worsened/0new unrelated. |
| Related full32 diagnostic | ΔNDCG@3 .058283;1calibration anchor worse. Không gọi independent heldout. |
| Personal12 same-catalog profiles | NDCG@5 .092127→.406019 (+.313892); fixedP5 .100000→.333333; actual20/27=74.07%; new discovery9/12. |
| Negative/exclusion | old5+new7negatives0bad,0exclusion violations. |
| Owner-accepted failures | RH10 có4irrelevant/5returned; RH03/RH04/RH11 empty. Small catalog/agent labels/transductive limits giữ nguyên. |

Final actual native32vectors maxabsdelta0; actual HTTP32Related+36Personal đúng frozen IDs/order. Rec-only1model,32doc,0queryinference. Parity là implementation verification, không phải evaluation chất lượng mới. Sparse UI1–5 dùng đúng frozen profiles.

Final Search corpus96ON +96OFF đúng frozen IDs/order/count;26ONresponsesHYBRID, OFF0. Actual PostgreSQL84filter/sort cases +pagination +6invalid =91cases PASS; facets/current price/visibility/order checked. Không dùng baseline P1 cũ thay final P2 replay.

Evidence: [native frozen parity](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/runtime-frozen-parity.json), [96ON](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/search-replay-C.json), [96OFF](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/search-replay-D.json), [84filter/sort +7](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/search-filter-matrix.json). Quality labels/rubric/splits/baselines/failures vẫn ở [frozen protocol](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/recovery-g1-20261129T020952/protocol-frozen.json), [final evaluation](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/recovery-g1-20261129T020952/final-evaluation.json); waiver ở [Owner waiver](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/integration-20261129-owner-waiver/owner-waiver-bound.json).

## 5. Implementation contract

| Search | Rec | Shared model | Search consumer | Related/Personal |
|---|---|---|---|---|
| false | false |0load|SQL/KEYWORD|legacy Related; Personal empty;0AI/private signal work|
| true | false |1|P1 semantic eligibility|legacy Related; Personal empty|
| false | true |1|SQL/KEYWORD,0queryinference|shared index; R1 +frozen Personal|
| true | true |1shared|P1 semantic|same shared index/model|

Shared read/reconcile/repair +complete committed fingerprint snapshot +current projection confirmation bảo vệ freshness; current canonical hydration sau ranking. First eligible consumer triggers lazy repair32; Home API không chờ model/index. Cold Related legacy, Personal empty/hidden. Fresh mount/navigation/invalidation/reload nhận ready; không polling/repeated prewarm/profile embeddings. Delayed native/read order và hide-at-hydration đều actual controlled race PASS.

Related giữ legacy formula/pool, max3/source excluded/dedup, chỉ conservative rerank legacyTop3. Personal distinct sources weighted5/3/1,max weight/product, only actor COMPLETED+PAID order snapshots (nullable variant supported), wishlist và purchased exclusions kể cả thiếu vector. Qualified unseen trước, seen fallback phải có other-source support, max5/fewer/empty, không popularity padding.

GET /storefront/recommendations chỉ viewed IDs public, cookie Customer không đọc private facts. GET /account/recommendations JWT+CUSTOMER, System/valid Branch principal forbidden403. viewedIds max12raw ULIDs trước dedup, repeat/comma parsing; malformed/oversize/arbitrary userId rejected400. Success private,no-store, reuse public product DTO; không raw vectors/scores/private histories.

FE keys gồm principal scope và ordered viewed IDs; auth pending/scope mismatch không hiện dữ liệu, cancel/remove khi logout/account switch; private Order/engagement invalidations reuse existing events. Guest nohistory0request, Customer noLocalviews vẫn đọc DB facts. BookSection đúng sau RecentlyViewed/FlashSale, trước bestseller; no fake view-all;1–5regular-width cards.

Search metadata: absent/OFF/exact/identifier/noq/fallback/no material contribution/filter removed/duplicate-only/visibility SQL retry→neutral KEYWORD; added eligible membership hoặc relevance reorder material→HYBRID. Explicit sort chỉ HYBRID khi thêm eligible membership. UI chỉ nhận actual successful idle current full query-key metadata; typing khácroute/pending/filter/query mismatch neutral, không suy từ length/count/error.

## 6. Config/setup và Owner bật feature

Agent không sửa .env Owner; env examples và docs/ai-search.md ghi independent flags defaultfalse. Owner đã chấp nhận AI/Checkout; chỉ còn kiểm tra3UI. Hướng dẫn bật AI sau đây giữ để tham khảo nếu cần, không yêu cầu thay cấu hình đang chạy. Owner tự đặt BE .env để bật cảhai:

    SEMANTIC_SEARCH_ENABLED=true
    AI_RECOMMENDATION_ENABLED=true
    AI_MODEL_PATH=D:/CTU/CT466E/bookora-ai-qa-20261128/models/e5-small

Giữ verified P1 cache path nếu Owner đang dùng path khác đã được verify; model/revision/manifest artifacts phải đúng pinned package, không thay/download model khác. Restart existing BE process sau khi đổi cấu hình. Không có FE flag/menu AI cần bật. Search-only:true/false; Rec-only:false/true; rollback OFF:false/false. Không cung cấp secret/API key mới. Dev: Owner restart process bằng npm run start:dev. Nếu dùng compiled production, Owner build source hiện tại bằng npm run build rồi chạy npm run start:prod theo quy trình đang dùng; FE production cũng dùng build/deploy workflow hiện có. Đây là hướng dẫn cho Owner; lượt UI hotfix chỉ chạy FE checks/build được cho phép tại§10, không deploy.

Cold native load/build là async và index không persist; first meaningful Detail/Home có thể legacy/empty rồi re-entry/reload sau ready. Không self-training. Quality/fewer/empty limits ở§4 giữ nguyên.

## 7. VERIFY Q/A/F/R/B, browser và protected regression

Các kết quả dưới đây là evidence đã chạy trong phiên VERIFY trước, được giữ nguyên. Lượt Owner-waiver closure trước chỉ cập nhật tài liệu/decision record và kiểm tra hash file. Lượt FE UI hotfix mới có verification riêng tại§10, không chạy lại full suites/benchmark hoặc mở recovery.

| Evidence thực chạy | Kết quả |
|---|---|
| API matrixD +bothOFF |44+12PASS; malformed/ownership/auth/expiredJWT/System/Branch403;16OrderStatus×PaymentStatus; nullable/missing/ghost snapshots;0behavior reembed. |
| Freshness |18committed-content/visibility cases cũ reuse vì không đổi foundation; mới4stock/rating/coupon/FlashSale no-reembed cases,2actual price/rating hydration consumers PASS. |
| F04/A09 actual races |3PASS: held old native completion after commit; held old projection read cannot overwrite; hide before Search canonical hydrate→actual SQL retry/KEYWORD/no hidden. |
| Fault/runtime |11PASS missing/corrupt combinations, real queue20 cap5, DB projection failure, actual native result deadline/hardkill/restart, invalid IPC.7supplement PASS valid384NaN, queue-full actual HTTP fallback, cold DB-only Home, private-cookie separation, concurrent wish exclusion. |
| Protected final revalidation |actual20mixed requests all200; saved synthetic INTERNAL preview canPlaceOrder; price changed→409CHECKOUT_PREVIEW_CHANGED, stock0→409CHECKOUT_OUT_OF_STOCK,0orders placed. |
| B14/B15 actual Chrome under mixed AI |Cart qty2/BuyNow2/Checkout preview2;172mixedHTTP all200,27queryinferences; Support Chat2contexts WS frames+render123.35/440.17ms. |
| Production entry |actual NODE_ENVproduction compiled main.js:Home200, native R1 beforeSearch, DB-onlyPersonal, Hybrid inference PASS. Turnstile enabled, no captcha action/external call. |
| Dev-watch |actual Nest start --watch isolated output, same4native/API assertions PASS; owned process tree stopped. |
| Full BE unit |1051PASS/130suites,0FAIL. |
| Full FE unit |1231PASS/239files,0FAIL. Vitest aggregate496includes describe suites, không gọi496files. |
| Relevant PostgreSQL e2e |150PASS/14suites: storefront ranking/performance/newest, authorization/auth, coupon/FlashSale, inventory/locks, Membership, review, order realtime, support. |
| Type/lint/schema/contract |BE tsc,FE vue-tsc,BE ESLint,Prisma validate,BE docs contract,FE generatedZod verify đều exit0. FE không có lint script, không invent lint PASS. |
| Builds/API |isolated Nest SWC+tsc-alias610files; final FE Vite exit0, existing chunk-size warnings retained. Actual serialized Swagger matches BE/FE187paths/253ops/313schemas;40Zod files/284ULID/0forbidden. |

Browser là actual Chrome158.0.8127.37/CDP Network/DOM/viewport/WS, không phải Owner human acceptance. B01coldguest0RecRequest; B02realviews+clear/correctslot; B03directcoldDetail→nativeR1 noSearch; B04actualUILogin DB-only +heart add/remove; B05syntheticQA order pending→COMPLETED+PAID→UNPAID; B06A→logout→B vớiheld actual Aresponse; B07API500/missing/OFF/empty hide independentHome; B08genuine cards/links/controls; B09positiveHybrid+emptySuggestionsEnter; B10exact/ISBN/OOD/noq/filter/sort/history/optional missing metadata; B11held same-qfilter vàrapid A→B; B12all5widths/1–5cards/keyboard/focus/reduced-motion; B13actualAdmin form+statusAPI+delete; B14commerce; B15two-context WS; B16D/B/E/Cmissing cùngbothON primary. Tất cảrequired cases cóPASS evidence.

Primary browser16PASS rows, extra8PASS, sparse8PASS, admin3PASS, protected3PASS, finalHeader5PASS. B16four completed PASS rows nằm trong file có hậu tốfailed vì sau đó sparse geometry selector sai; không gọi cảfile PASS. Sparse đã rerun riêng PASS. Expectedconsole500twoentries do injected B07 giữ nguyên;0unhandled pageerrors. Optionalmetadata test chỉ strip field từactualHTTP ởbrowserboundary, không giảserver tự omit. NaN/timeouts/DB faults là deliberate QA injection ngoài production, không gọi natural model corruption.

Failures/harness corrections giữ nguyên: Related URL matcher bỏ ?limit=3; addInitScript reset history mỗinavigation; Cardselector div[data-slot=card]; Wishlist remove phảiDELETE; CSRF cookie rotate sauform; status riêngPATCH/:id/status; QA combinationKey DEFAULT vàdeleteDRAFT domain invariants. Không sửa business logic để làm harness qua. Admin successful DELETE đổi riêng ownQAmedia URL sanglocalhost trước cleanup để không xóa external Owner object.

Live external Google OAuth/VNPay charge/Return/IPN/GHN shipment không thực hiện: không tạo giao dịch hoặc gửi ra external service trong QA. Existing auth/payment/shipping state logic nằm trong fullunit/protected checks; không gọi live external PASS. Actual Cart/INTERNAL preview/final conflict/WS evidence đáp ứng representative protected runtime; performance Checkout vẫn FAIL riêng.

Evidence chính: [API44](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/api-matrix-D.json), [faults](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/runtime-faults.json), [supplement](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/runtime-supplement.json), [races](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/runtime-races.json), [current hydration](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/hydration-current.json), [final revalidation](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/protected-final-revalidation.json). Browser [primary](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/browser-primary-1795943275521.json), [extra](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/browser-extra-1795943605174.json), [sparse](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/browser-flags-sparse-1795943516254.json), [flag rows in preserved failed container](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/browser-flags-sparse-failed-1795943366515.json), [admin](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/browser-admin-1795943765085.json), [protected](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/browser-protected-1795943775419.json), [Header final](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/browser-header-final.json), [visual review](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/visual-review.json). CácJSON trỏ exact PNG/network/timing. Commands/cwd/exit/log trong check-*.json và build-*.json; [full checks](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/full-checks-complete.json).

## 8. Final performance — numeric FAIL giữ nguyên, Owner-accepted exceptions

Old18raw modes và historical Exact FAIL78.2429→93.4335ms,Δ15.1906>10ms vẫn giữ. Sau audit/diagnostic, frozen new protocol: đúng1round với2counterbalanced passes A/B/C/D/E/AO rồiAO/E/D/C/B/A; same-concurrency50warmup,200measured/group/pass,c1/c5; checkout2warm+5c1+5c5 mỗimode/pass, giữ30/min không bypass; mixed500requests/mode/pass,c5. Pool all samples,ceil(np)-1, không trim/adaptive rerun. Targets giữ300/800ms, paired max10%/10ms,eligible mixed≥90%,0HTTPerror.

Tổng65.320measured HTTP,0errors; normalgroupn400/mode/c; checkoutn10/mode/c; mixed1000/mode.8ONruntimes mỗi1model,4OFF0model,steady doc delta0all12; fastExact/identifier/browse/Home/Suggestions0AI projection/inference,steadyRec0query/document inference,Rec-onlySearch0queryinference. MỗicoldONbuild32, không lấyempty/fallback làm speedup.

| Corrected Exact c5 mode | P50ms | P95ms | n |
|---|---:|---:|---:|
| A | 47.7125 | 59.1932 | 400 |
| B | 46.1949 | 59.4833 | 400 |
| C | 46.4214 | 53.8081 | 400 |

A→B p95delta+0.2901ms; A→C -5.3851ms:PASS. Đây là fresh corrected-protocol pooled statistic, khác historical median-of3n50; **không diễn giải là microhotfix làm nhanh39ms**.

| Warm AI c5 | P50ms | P95ms | expected exact output coverage |
|---|---:|---:|---:|
| C customer-profile | 141.4117 | 173.5111 | 388/400 (97.00%) |
| C guest-profile | 123.8270 | 143.0154 | 396/400 (99.00%) |
| C related | 132.8827 | 147.8050 | 381/400 (95.25%) |
| C semantic | 109.0080 | 129.2327 | 399/400 (99.75%) |
| D customer-profile | 139.4401 | 160.2477 | 389/400 (97.25%) |
| D guest-profile | 122.4128 | 139.1058 | 398/400 (99.50%) |
| D related | 135.3459 | 151.8574 | 384/400 (96.00%) |

MixedC:Search166/168=98.81%,Related166/166,guest166/166,Customer166/166. D:Related165/166=99.40%,guest/Customer166/166; DSearch làKEYWORD. Technical fallback samples đều nằm trong latency/coverage; không nhầm abstention quality.

**Hai comparisons vẫn numeric FAIL; Owner đã chấp nhận performance exceptions riêng tại§1:**

| Comparison | baseline p95ms | P2 p95ms | delta ms | tolerance ms | verdict |
|---|---:|---:|---:|---:|---|
| A-to-B-checkout-c5-p95 | 36.6018 | 56.0151 | 19.4133 | 10 | **FAIL** |
| AO-to-E-checkout-c1-p95 | 41.0010 | 60.2853 | 19.2843 | 10 | **FAIL** |

Checkoutn10nên frozenp95 làmaximum củaall10. Bc5 first-pass batch54.71–56.02ms, second35.08–37.85; Ec1 first23.00–60.29ms,second10.97–12.99; AO cũng biến thiên. Source Checkout/Cart/Auth/Authorization không đổi, nhưng không đủ evidence quy fail hoàn toàn cho noise hoặc xác lập causal source regression. Functional Checkout PASS không thay đổi verdict latency FAIL. Owner đã chấp nhận đúng hai performance exceptions này; technical closure theo§1 không đồng nghĩa numeric PASS. Repeat policy đã dùng hết; không có round thứhai, không chỉnh ngưỡng/hạgate/sửa business Checkout. Không chạy thêm test suites/benchmark hoặc tuning; pending Owner manual acceptance.

Maximum sampled parent+childRSS 959.15MiB; minimum sampled OSfree 968.30MiB. Per-phase Windows CPU counters được differencing qua cùng wall interval, one-core equivalent; không gọi cumulative seconds làCPU%. Eventloop histogram20ms cumulative snapshots, diagnostic GC tách riêng. Resource boundary/mixed-mid samples không phải continuous absolute peak; không suy scale từ32products.

Actual warm-index browser3repeats Home existing content793.53/395.75/412.65ms,Personal853.07/409.34/418.74ms; visible selectors, không phảiLCP. Three Related/Search visible repeats vàcold/loading states trong browser flags/sparse +home timings. HomeAPI200 while modelLoading392.21ms; DB-onlyfirstempty180.71ms initiate repair, meaningful reentry ready with1model/0priorSearch.

Evidence: [frozen protocol](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/final-performance-protocol.json), [freeze proof](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/final-performance-freeze-proof.json),12final-benchmark-pass-{0,1}-{mode}.json trong archive, [all693check results](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/final-benchmark-analysis.json), [checkout raw/source audit](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/checkout-final-audit.json), [resource/report extracts](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/final-report-data.json), [Home observed times](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/browser-home-timings.json). Old18raw files và oldFAIL ở integration archive nguyênhash.

## 9. Cleanup, integrity, Git và technical closure

Exact owned DB bookora_ai_p2_final_qa_20261129 đãDROP; no current-session disposableDB hoặcQA backend/manager/native/preview/dev-watch process còn. Own corrupt model copy đã xóa, original pinned cache vàcompiled/evidence/scripts giữ. Không stop Owner processes.22old auth-hardening testDB names predating session được giữ vì không thuộc run này; initial global-zero cleanupassertfalse được bảo toàn, scoped cleanup-confirmed PASS không xóa unknown/Owner DB.

Final integrity:42/42originalP2 +72/72Recovery +154/154integration files nguyênhash, P1handoff nguyênSHA, semantic-document.ts vàproduct-vector-index.service.ts byte-identicalHEAD,2685source files nguyên so finalmeasurement lock. BothHEAD/OwnerAGENTS/CLAUDE/.env unchanged; Owner32publicfingerprints exact match trong read-onlytransaction; git diff --check exit0. No Git write actions/dependencies/schema changes.

Evidence: [integrity](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/final-integrity.json), [scoped cleanup confirmation](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/cleanup-confirmed.json), [initial cleanup record](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/cleanup-final.json).

Git status BE snapshot tại final integrity của phiên VERIFY trước (giữ nguyên làm evidence lịch sử):

~~~text
 M .env.example
 M .env.production.example
 M .env.test.example
 M AGENTS.md
 M CLAUDE.md
 M docs/ai-search.md
 M docs/openapi.json
 M src/app.module.ts
 M src/config/ai.config.ts
 M src/config/env.keys.ts
 M src/modules/ai/ai-catalog.repository.ts
 M src/modules/ai/ai.module.ts
 M src/modules/ai/ai.types.ts
 M src/modules/ai/embedding.service.spec.ts
 M src/modules/ai/embedding.service.ts
 M src/modules/ai/semantic-search.service.ts
 M src/modules/storefront-catalog/dto/storefront-catalog.dto.ts
 M src/modules/storefront-catalog/storefront-catalog.module.ts
 M src/modules/storefront-catalog/storefront-catalog.repository.ts
 M src/modules/storefront-catalog/storefront-catalog.service.ts
?? src/modules/ai/ai-recommendation.service.spec.ts
?? src/modules/ai/ai-recommendation.service.ts
?? src/modules/ai/recommendation-ranking.spec.ts
?? src/modules/ai/recommendation-ranking.ts
?? src/modules/recommendations/
?? src/modules/storefront-catalog/search-mode-fast-path.spec.ts
?? src/modules/storefront-catalog/search-mode.spec.ts
~~~

Git status FE snapshot tại final integrity của phiên VERIFY trước (giữ nguyên làm evidence lịch sử):

~~~text
 M AGENTS.md
 M CLAUDE.md
 M openapi/bookora.openapi.json
 M src/api/generated/models/index.ts
 M src/api/generated/models/publicProductListResponseDto.ts
 M src/components/client/home/BookSection.vue
 M src/components/client/layout/ClientHeader.test.ts
 M src/components/client/layout/ClientHeader.vue
 M src/features/engagement/components/WishlistButton.vue
 M src/features/storefront/api/storefront-api.ts
 M src/layouts/ClientLayout.vue
 M src/main.ts
 M src/pages/app/catalog/BookListPage.vue
 M src/pages/app/home/HomePage.test.ts
 M src/pages/app/home/HomePage.vue
?? Bookora_AI_Search_Recommendation_Phase2_Handoff.md
?? src/api/generated/endpoints/recommendations/
?? src/api/generated/models/customerRecommendations200.ts
?? src/api/generated/models/customerRecommendationsParams.ts
?? src/api/generated/models/publicSearchMode.ts
?? src/api/generated/models/storefrontRecommendations200.ts
?? src/api/generated/models/storefrontRecommendationsParams.ts
?? src/api/generated/zod/recommendations/
?? src/features/recommendations/
?? src/features/storefront/composables/use-search-recognition.test.ts
?? src/features/storefront/composables/use-search-recognition.ts
?? src/layouts/ClientLayout.guest-auth.test.ts
~~~

Reproduce bằng read-only raw analysis: node D:/CTU/CT466E/bookora-ai-p2-qa-20261129/performance-hotfix-final-20261129T082714/final-benchmark-analysis-readonly.cjs (tính lại từ đủ12raw files, chỉ in kết quả, không ghi/đè artifact). Không chạy final-benchmark.cjs lần nữa. DB đãdrop nên scripts mutation không chạy lại trực tiếp; phải có QA clone/Owner scope mới. Các script chỉ chuẩn bị nhưng không chạy không được tínhPASS.

Technical closure boundary lịch sử: Owner chấp nhận đúng hai numeric Checkout performance exceptions, không yêu cầu thêm performance work. Yêu cầu mới xác nhận Owner đã chấp nhận chức năng/chất lượng AI/tốc độ thực tế/Checkout và chỉ cho phép3FE UI fixes cùng targeted verification tại§10. Existing edits được bảo toàn; không tuning/recovery/benchmark, không tự bật features, không rollback/commit/push. Chỉ còn Owner kiểm tra cuối3UI.

## 10. Owner demo guide và phân biệt acceptance

P2 ở trạng thái **DONE — TECHNICALLY VERIFIED WITH OWNER-ACCEPTED PERFORMANCE EXCEPTIONS**. Theo yêu cầu UI hotfix mới nhất, Owner đã manual test và hài lòng về chức năng/chất lượng AI/tốc độ thực tế/Checkout; Owner xác nhận lại hai performance exceptions. Numeric FAIL giữ nguyên. **UI HOTFIX DONE (VERIFIED); pending Owner kiểm tra cuối đúng3UI dưới đây.** Agent không sửa .env hoặc bật flags.

Checklist AI/Checkout đã được Owner chấp nhận — giữ làm demo reference, không yêu cầu nghiệm thu lại:

1. AI Search: tìm bốn mươi bài viết từ chuyên mục Cảm thức; kiểm tra green Sparkles/Tìm kiếm thông minh khi HTTP trảHYBRID. Tìm exact Steve Jobs/ISBN hoặc bỏquery thì không nhận AI sai; đổifilter/query không giữ indicator cũ.
2. AI Similar Products: mở trực tiếp Steve Jobs không Search trước; sau cold repair, re-entry/reload và kiểm tra Related max3, không chứa chính sản phẩm/duplicate.
3. Homepage Guest: xem Shoe Dog vàElon Musk rồi vềHome; kiểm tra Dành riêng cho bạn đúngslot,max5/fewer; clearhistory thìẩn.
4. Customer Personalization: Wishlist add/remove rồi revisitHome; kiểm tra tín hiệu purchase chỉCOMPLETED+PAID và wishlist/purchased exclusions, không bắt buộc có localviews.
5. Logout/đổiaccount/mobile: không lộ gợi ý account trước; xem tại1440/1024/768/390/320px. Kiểm tra Cart/BuyNow đúngquantity và Checkout preview theo luồng thường dùng.

Cold index lazy: request đầu có thểRelatedlegacy/Personalempty trong lúc repair; chờ load/build và re-entry/reload có ý nghĩa, không cần Search trước và không có polling. Max5 có thểfewer/empty theo relevance gate, không chèn bestseller để lấp chỗ.

Verified HTTP/UI examples trên catalog thực tế, không hardcode production:

- Steve Jobs: legacy Elon Musk → Xây Dựng Câu Chuyện Thương Hiệu → Shoe Dog; R1 actual Elon Musk → Shoe Dog → Xây Dựng Câu Chuyện Thương Hiệu. Chỉ reorder legacyTop3,max3,no source/duplicates. Có thểcoldlegacy trướcindexready; fresh detail/reentry sau ready hiển thịR1.
- Guest mở Shoe Dog vàElon Musk rồiHome: actual local viewed history tạo3qualified recommendations trong đúngsection; clear history hides. Customer cóWishlist hai sản phẩm này mà noLocalviews vẫn nhận gợi ý; heart add/remove và Home revisit cập nhậtsignal/exclusion. QA purchase-onlyCOMPLETED+PAID vàinvalid states đã kiểm tra, không có Ownerpayment giả.
- Search query bốn mươi bài viết từ chuyên mục Cảm thức: actualHYBRID,greenSparkles/Tìm kiếm thông minh; emptySuggestionsEnter vẫnsubmit. Strong exact/ISBN/OOD/noq/disabled/filter-removesContribution neutral. Đổi input/filter khipending không mượnmetadataquerycũ.
- Max5Personal có thểfewer/empty; RH03/RH04/RH11 vàRH10failures vẫnđúng§4. Không bestsellerpadding/fakeviewall. Model không tự học; recommendations đổi theo publiccatalog vàcurrentviewed/wishlist/completed-paidfacts.

### Final FE UI/UX Hotfix — 29/11/2026

**BOUND:** đúng3sửa template classes trong3FE components; script blocks, nhận diện AI, API, model, ranking, flags và business logic không đổi. GitNexus impact trước sửa: LOW; Header2direct layouts, ProductCard3direct consumers/2indirect pages, BookList0indexed callers (manual route trace). Không dependency/style trùng lặp mới.

| FIX / file | Root cause và sửa nhỏ nhất |
|---|---|
| FIX-01 · src/components/client/layout/ClientHeader.vue | Static px-5 ghi đè dynamic pl-11 qua Tailwind merge, làm AI text padding20px và chồng icon11px. Loại conflict; explicit desktop AI44px/keyword20px, mobile AI36px/keyword12px; giữ right padding/clear/recognition. |
| FIX-02 · src/pages/app/catalog/BookListPage.vue | Flex title dài tranh chỗ controls. Grid minmax(0,1fr)/auto ởxl, title min-width0 +anywhere wrapping; controls không shrink và cùng hàng ởdesktop≥1024, wrap hợp lý bên dưới ởtablet/mobile. |
| FIX-03 · src/features/storefront/components/ProductCard.vue | Shared card title thiếu group-hover màu xanh. Reuse existing group và pattern transition-colors duration-200/group-hover Client Green; thêm group-focus-within theo pattern hiện có, áp dụng chung Personal/Related. |

**VERIFY:** actual Chrome158/CDP Network/DOM/CSS/Page,32sản phẩm public thực; isolated guest context, không dùng Owner cookies, không fake catalog/API. Final combined12/12logical cases PASS:5widths1440/1024/768/390/320 ×4queries (AI ngắn/dài,exact keyword,84ký tự liền); AI/keyword/empty/focus/clear; desktop3controls cùng hàng; cảhai sections hover+keyboard focus đúng xanh/200ms, không page overflow. Search submit/sort/page size/grid-list/Live Suggestions ArrowDown/Escape/click và title/image navigation/guest Wishlist→login PASS.

Primary browser artifact giữ nguyên10PASS/2FAIL: Escape assertion trước khi leave transition170ms kết thúc và một390navigation gặp2Chrome ERR_INSUFFICIENT_RESOURCES. Sửa timing assertion cho hidden state và rerun riêng390 bằng fresh context:2/2PASS,0errors; không sửa production behavior/timeout/gate để rerun. Toàn bộ runs giữ nguyên, không gọi primary artifact PASS.0HTTP≥400,0unhandled pageerrors,0non-GET requests. Đã đọc trực quan7ảnh Search sạch +6ảnh Personal/Related hover (1440/390/320); geometry/color checks đủ5widths.

Targeted FE **49tests/7files PASS**, vue-tsc -b **exit0**, Vite production build isolated output **exit0**; existing chunk-size/plugin timing warnings giữ tronglog. Không chạy lại full AI suites/POC/performance benchmark hoặc mở Recovery. Browser-owned contexts/process đã đóng; không tạo server/QA DB,0DBmutations; không stop Owner processes. BE739files và cảhai.env nguyênhash;3Vue chỉ đổi classes và script blocks byte-identical với preflight. Existing edits/dependencies/HEAD và old performance evidence bảo toàn; không commit/push.

Evidence: [UI verification summary](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/final-ui-hotfix-20261129/verification-summary.json), [before reproduction](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/final-ui-hotfix-20261129/browser-before-1795948313630.json), [primary after — giữ2failures](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/final-ui-hotfix-20261129/browser-after-1795948372545.json), [Search interaction rerun](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/final-ui-hotfix-20261129/browser-after-1795948489078.json), [390hover rerun](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/final-ui-hotfix-20261129/browser-after-1795948556215.json), [visual review](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/final-ui-hotfix-20261129/visual-review.json), [final preservation](D:/CTU/CT466E/bookora-ai-p2-qa-20261129/final-ui-hotfix-20261129/final-preservation.json). Summary trỏ exact screenshots và command/cwd/exit/log của3checks; snapshot Handoff trước sửa giữ trong cùngarchive.

**Owner final visual checklist — chỉ3điểm:**

1. AI Search input: query ngắn/dài không đè Sparkles; thử keyword/clear/focus ởdesktop/mobile.
2. Results header: query dài wrap riêng; Sort/Page Size/Grid–List cùng hàng desktop, không overflow mobile.
3. Hover card ởDành riêng cho bạn vàSản phẩm liên quan: title chuyển Client Primary Green đồng bộ.

**P2 technical closure: DONE — TECHNICALLY VERIFIED WITH OWNER-ACCEPTED PERFORMANCE EXCEPTIONS. UI HOTFIX DONE (VERIFIED), pending Owner final visual acceptance3UI. Hai Checkout numeric FAIL(+19.4133ms/+19.2843ms) và historical ExactFAIL giữ nguyên; Owner acceptance không miễn correctness/security/business/functional gates và không tạo independent validation.**
