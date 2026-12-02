# Bookora — Reorder & Product Revenue Handoff

Ngày bàn giao: 02/12/2026 (Asia/Saigon).

## Final verdict

**DONE (VERIFIED)** trong phạm vi mini phase đã khóa: Mua lại đơn COMPLETED và báo cáo doanh thu sản phẩm/biến thể. Đã chạy ứng dụng FE + NestJS + PostgreSQL QA thật, kiểm tra Chrome bằng full CDP, đọc trực quan screenshots ở cả năm viewport, chạy toàn bộ unit suites và các kiểm tra bên dưới.

Không commit/push. Không sửa schema, migration, dependency, lockfile hoặc `.env`. Không mở lại AI benchmark hay hai Checkout numeric exceptions đã được Owner chấp nhận. Không tạo thanh toán/giao hàng thật. Owner database chỉ được audit trong transaction READ ONLY.

Baseline: FE `ee03b15b606ec491cecccabfc9246079520e3901`; BE `8a046d6268d284c544a7a7b3233e7b7de125341f`. Các thay đổi có sẵn của Owner tại `AGENTS.md`, `CLAUDE.md` ở cả hai repo được giữ nguyên.

## Source changes

BE root: `D:\CTU\CT466E\bookora-api\bookora-api`.

| File/nhóm file | Thay đổi và lý do |
| --- | --- |
| `src/modules/customer-orders/customer-order-reorder.service.ts`, `dto/reorder.dto.ts` | Service riêng kiểm tra principal, ownership, COMPLETED và đọc variant/quantity snapshot; response typed gồm added/skipped/cart. |
| `customer-orders.controller.ts`, `customer-orders.module.ts` | Endpoint reorder, JWT/CSRF/branch header, DTO/OpenAPI; inject service qua CartModule. |
| `src/modules/cart/cart.module.ts` | Export CartService để reuse nghiệp vụ. |
| `cart.service.ts`, `cart.repository.ts` | Batch reorder dùng CartValidationService/StorefrontPriceService/CartMapper hiện có; cộng dồn và kiểm tra tồn trong transaction Serializable có retry conflict hiện có. Không sửa semantics các thao tác Cart cũ. |
| `src/modules/revenue-reports/dto/product-revenue.dto.ts`, `dto/index.ts` | Contract typed cho sort, page, historical identity, summary, product và variant. |
| `revenue-reports.repository.ts` | SQL aggregate từ OrderItem snapshot; summary/Top 5, trang sản phẩm và lazy variant; giữ nguyên completed CTE và công thức Overview. |
| `revenue-reports.service.ts`, `revenue-reports.controller.ts` | Reuse scope/date resolver và guards/quyền báo cáo hiện có. |
| `src/modules/dashboard/dashboard.repository.ts` | Group Top Products bằng identity ổn định thay vì tên; giữ ranking theo quantity của Dashboard. |
| `docs/openapi.json` | Sinh lại từ backend thực tế. |
| `customer-order-reorder.service.spec.ts` | Kiểm tra principal/snapshot delegation và không nuốt lỗi database. |
| `test/helpers/reorder-product-revenue-fixtures.ts`, `test/reorder-product-revenue-postgres.e2e-spec.ts` | Fixture disposable PostgreSQL và 8 integration tests về concurrency, pricing, historical revenue, reconciliation, pagination, timezone. |
| `test/reorder-product-revenue-runtime.ts` | Harness NestJS thật, JWT/CSRF thật, synthetic sessions và HTTP acceptance; giữ làm công cụ QA có thể chạy lại, không phải runtime production. |

FE root: `D:\CTU\CT466E\bookora-web\bookora-web`.

| File/nhóm file | Thay đổi và lý do |
| --- | --- |
| `src/features/orders/components/CustomerReorderAction.vue` | Component dùng chung Button/Dialog/ScrollArea, loading, full/partial/all-skipped; current branch, chống stale account/branch và không retry mutation. |
| `src/features/orders/api/customer-orders-api.ts` | Typed API wrapper, explicit branch header, không refresh/retry mutation. |
| `src/features/cart/api/cart-api.ts` | Expose sync hiện có và guard context trước/sau cancel query để không ghi stale cache; reuse cross-tab channel. |
| `src/pages/app/account/AccountOrdersPage.vue`, `AccountOrderDetailPage.vue` | Hiển thị component chỉ với COMPLETED ở cả danh sách và chi tiết. |
| `src/features/analytics/ProductRevenuePanel.vue` | KPI, Top 5, DataTable phân trang/sort, tỷ trọng toàn tập; không search. Giữ metadata trong lúc tải page tiếp theo để tránh tự reset page 1. |
| `ProductVariantRevenue.vue` | Query chi tiết chỉ khi expand, key theo scope/filter/product. |
| `RevenueReportPage.vue` | Hai tabs và shared filters, tab query trên URL; groupBy/CSV của Overview giữ riêng trong tab cũ. |
| `DashboardView.vue` | “Xem tất cả” theo quyền, đúng route/tab/scope/preset/custom date. |
| `src/composables/use-admin-route-reevaluation.ts` | Giữ query/hash khi force reevaluate route sau đổi phạm vi. Lỗi mất query được phát hiện bằng browser thật. |
| `CustomerReorderAction.test.ts`, `ProductRevenuePanel.test.ts`, `use-admin-route-reevaluation.test.ts`, `AccountOrdersHotfix7.test.ts` | Test hành vi loading/double-click/stale response/cache, pagination chờ response, lazy detail/scope change và route query; stub child cho test trang cũ. |
| `openapi/bookora.openapi.json`, `src/api/generated/{endpoints,models,zod}` | Sinh bằng pipeline OpenAPI → Orval/Zod hiện có, không hand-edit generated API. |
| `D:/CTU/CT466E/bookora-reorder-revenue-qa-20261202/` | Evidence JSON, screenshot thật, first failed attempt log và audit runner chỉ đọc. |

## Decision Lock compliance

| Lock | Kết quả |
| --- | --- |
| DL01–DL02 | CUSTOMER, own COMPLETED order; nút ở hai trang, backend kiểm tra lại. |
| DL03–DL05 | Storefront branch hiện tại, giữ variant/quantity và cộng dồn; không tự đổi branch, giảm quantity hay thay variant. |
| DL06 | Partial success chỉ cho lỗi khả dụng đã xác định; all-skipped giữ CartItem. Lỗi hệ thống được propagate. |
| DL07–DL08 | Current price/stock/Flash Sale; không copy coupon/shipping/address/payment/old price; không tạo Order, reserve quota hoặc redeem coupon. |
| DL09–DL10 | Tabs trong trang Revenue hiện có, không thêm sidebar; reuse quyền `reports.revenue.read` và branch scope. |
| DL11–DL13 | Historic snapshot SQL, KPI/Top 5/server pagination, expandable variants. |
| DL14 | Không product search input/toolbar/query; HTTP unknown search query bị reject. |
| DL15 | Dashboard giữ scope/date và mở `tab=products`; System và Branch Admin đều đã bấm thử thật. |
| DL16–DL17 | Không schema/migration/dependency/infrastructure mới; PostgreSQL integration và full Chrome CDP đã chạy. |

## Reorder business rules và API

`POST /api/v1/customer/orders/:orderId/reorder`

- JWT + CSRF; orderId ULID; principal CUSTOMER; ownership từ token; status COMPLETED.
- `X-Branch-Id` theo contract Cart; branch phải active. Thiếu/inactive branch bị reject.
- Đọc snapshot, gộp quantity các dòng cùng variantId nhất quán, batch load variant/stock/cart. Kiểm tra quantity sau cộng dồn trong cùng Serializable transaction. Conflict P2034 được retry theo helper hiện có.
- Inactive product/variant, variant null/deleted, hết tồn hoặc tổng quantity vượt tồn: bỏ toàn bộ dòng đó và trả lý do; không tự cắt quantity.
- CartMapper trả giá/Flash Sale hiện tại theo branch. Reorder không giữ tồn hoặc quota. Checkout Final Revalidation tiếp tục là authority cuối.
- Response envelope hiện có, HTTP 201: `data.added[]`, `data.skipped[]`, `data.cart`. Mỗi dòng có variantId nullable, productName, variantLabel, quantity, reason nullable. `cart=null` nếu không thêm dòng nào.
- Full success: toast + Cart. Partial: Dialog liệt kê đầy đủ lý do + lựa chọn đến Cart. All-skipped: Dialog và giữ trang.
- Không auto retry mutation. Disabled/loading ngăn double-click tại component. Pending response bị bỏ khi user ID/branch thay đổi hoặc component unmount; refresh profile cùng user ID không bị coi là đổi tài khoản.

## Revenue formula, scope và reconciliation

API mới (cùng guards/quyền của Revenue Reports):

- `GET /api/v1/reports/revenue/products/summary`: totals toàn bộ tập và Top 5 netRevenue.
- `GET /api/v1/reports/revenue/products`: server page/limit, `sortBy=netRevenue|soldQuantity`, `sortOrder=asc|desc`; tie-break bằng productKey.
- `GET /api/v1/reports/revenue/products/:productKey/variants`: lazy variant breakdown.

GLOBAL khi System Admin không chọn branch; BRANCH theo `X-Branch-Id` hợp lệ. Branch Admin chỉ assigned branch. Không nhận scope từ query tùy ý. FE query keys chứa scope và filters; panel remount khi scope/filter đổi để loại detail cũ.

Tập đơn dùng đúng COMPLETED/completion history/timezone Asia/Ho_Chi_Minh và payment method resolver của Overview; không thêm filter PAID riêng.

| Giá trị | Công thức SQL numeric |
| --- | --- |
| Gross revenue | `SUM(original_price * quantity)` |
| Product discount | `SUM(discount_amount)` |
| Merchandise before coupon | `SUM(line_total)` |
| Allocated order coupon | `SUM(coupon_discount_amount)` |
| Net product revenue | `SUM(line_total - coupon_discount_amount)` |
| Sold quantity | `SUM(quantity)` |
| Revenue share | Net product / merchandise revenue **toàn bộ tập cùng filters** × 100; zero denominator → 0 |

`line_total` đã chứa current unit price lúc Checkout, nên không trừ catalog/Flash Sale lần hai. Shipping fee/Shipping Coupon không phân bổ vào sản phẩm. SQL giữ numeric đến mapping theo number contract hiện có.

Historical identity: ưu tiên `product:<OrderItem.product_id>`, sau đó product của linked variant còn tồn tại, cuối cùng `legacy-item:<OrderItem.id>`. Variant dùng `variant:<variant_id>`, thiếu ID thì per-item legacy key. Không group theo tên/slug; không inner join catalog làm rơi doanh thu. Nhãn/ảnh snapshot mới nhất được chọn deterministic theo createdAt/id. Mặc định variant label “Mặc định” nếu rỗng.

Reconciliation trên fixture thật:

- GLOBAL: **3.426.000đ**, **49** quantity; QA Cần Thơ: **3.046.000đ**, **44** quantity; nhánh còn lại 380.000đ/5 quantity.
- GLOBAL COD: **2.954.000đ**; VNPAY: **472.000đ**. Branch Admin QA Cần Thơ VNPAY: 472.000đ/8 quantity.
- Sản phẩm nhiều biến thể: **490.000đ = 260.000đ + 230.000đ**, quantity 7 = 4 + 3.
- PostgreSQL test đối chiếu mọi product với tổng variants; tổng toàn bộ products = Overview merchandiseRevenue; merchandiseRevenue + net shipping = existing completedRevenue. Không dùng tổng current page để ép khớp.
- Audit Owner DB READ ONLY: **30** completed orders; **0** subtotal/coupon/line discrepancy; **0** payment chưa PAID, **0** thiếu/nhân đôi completion event. Không backfill/chỉnh dữ liệu. Xem `owner-snapshot-audit.json`.

## Acceptance — Reorder

PASS dưới đây ghi rõ cách kiểm chứng; không có nghĩa mọi tổ hợp đã chạy thủ công.

| Case | Kết quả và bằng chứng |
| --- | --- |
| R01 | PASS — PostgreSQL quantity của snapshot; duplicate cùng variant aggregate đúng trong Cart. |
| R02 | PASS — PostgreSQL và browser FULL: 2 variant, quantities 2/3, current prices 120.000/200.000đ. |
| R03 | PASS — PostgreSQL đã có quantity 1 → 3, không overwrite; browser cộng dồn các lần bấm có chủ ý. |
| R04 | PASS — PostgreSQL combined quantity vượt stock bị skip; concurrent requests không vượt tồn. |
| R05 | PASS — PostgreSQL và dialog thật hiển thị hết hàng/inactive/deleted/null/ngừng kinh doanh, không thay variant. |
| R06 | PASS — HTTP/browser PARTIAL: 1 added, 4 skipped, đủ lý do; có nút đến Cart. |
| R07 | PASS — PostgreSQL all-skipped không đổi CartItem; browser list/detail giữ trang, 0 added/4 skipped. |
| R08 | PASS — đơn branch cũ khác branch hiện tại; PostgreSQL và browser dùng QA Cần Thơ, có thông tin branch. |
| R09 | PASS — actual HTTP thiếu/inactive branch bị reject. |
| R10 | PASS — FE component/page tests chỉ render COMPLETED; actual HTTP reject pending/cancelled. |
| R11 | PASS — actual JWT/CSRF/ownership/role/ULID rejection; service test dùng authenticated principal. |
| R12 | PASS — PostgreSQL current Flash Sale 50.000đ; quota giảm/hết hạn trở lại 120.000đ; allocation/redemption count = 0. |
| R13 | PASS — PostgreSQL Serializable concurrent requests; FE double-click chỉ 1 call, stale account/branch response bị bỏ; cùng user refresh profile vẫn sync. |
| R14 | PASS — browser header/cache và hai tab thật: quantity 14 → 20, tab còn lại cập nhật; xem cross-tab rerun evidence. |
| R15 | PASS — source Final Revalidation không đổi; full Checkout unit suite/regression; browser từ Cart sang Checkout đúng variant/quantity/current price, coupon chưa áp dụng và chưa chọn địa chỉ. Không tạo đơn/thanh toán thật trong browser. |
| R16 | PASS — PostgreSQL Add/Update/Remove; full suites bao gồm Cart/Buy Now/Checkout/History/Review; browser action Review/Support/Detail giữ bố cục và tồn tại. |

## Acceptance — Product Revenue

| Case | Kết quả và bằng chứng |
| --- | --- |
| P01 | PASS — PostgreSQL/HTTP/browser GLOBAL nhiều branch: 3.426.000đ. |
| P02 | PASS — System Admin chọn branch thật: 3.046.000đ; giữ product tab/filter. |
| P03 | PASS — Branch Admin login thật, assigned branch; HTTP result khớp scope của System Admin. |
| P04 | PASS — actual HTTP reject unassigned/missing branch, denied role/customer và query injection. |
| P05 | PASS — PostgreSQL boundary 16:59:59.999Z / 17:00Z; browser 7D/30D/90D và CUSTOM; Dashboard giữ date. |
| P06 | PASS — PostgreSQL COD + VNPAY = ALL; browser COD/VNPAY/ALL, query theo filter. |
| P07 | PASS — PostgreSQL fixture pending/cancelled bị loại khỏi completed sums. |
| P08 | PASS — PostgreSQL grouping nhiều variants, browser 2 variant trong product. |
| P09 | PASS — PostgreSQL snapshot/catalog discount/coupon/shipping reconciliation; không đọc lại giá catalog để tính lịch sử; test current Flash Sale và snapshot invariant. |
| P10 | PASS — PostgreSQL tổng variants từng product khớp; browser 260.000 + 230.000 = 490.000đ. |
| P11 | PASS — PostgreSQL mọi products sum = merchandiseRevenue; actual HTTP Overview reconciliation. |
| P12 | PASS — PostgreSQL đổi tên/giá/inactive/delete variant không đổi revenue; cùng tên khác IDs và hai legacy rows không bị gộp nhầm. |
| P13 | PASS — PostgreSQL stable pages/Top 5/full denominator; browser sort quantity asc, page 2/2 và limit 20; regression test giữ page trong khi request pending. |
| P14 | PASS — PostgreSQL zero revenue/denominator và empty page; browser CUSTOM empty, giữ request tạo skeleton, HTTP 500 injection tạo error và retry phục hồi. |
| P15 | PASS — browser expand variants; FE test expand/collapse và previous-branch detail response trả muộn không hiện ở branch mới. |
| P16 | PASS — browser bấm Dashboard “Xem tất cả” cho System/Branch, đúng route/tab/scope/custom hoặc preset. |
| P17 | PASS — full suites/report tests; HTTP Overview và CSV export 200, cùng merchandise totals; source trend/branch formulas giữ nguyên. |
| P18 | PASS — actual DOM cả năm viewport: 0 search inputs trong product panel; DataTable không có search config; HTTP search query reject. |

## Actual runtime, browser và responsive evidence

Chạy NestJS QA port 8001 + Vite QA 5174, PostgreSQL disposable có 3 branch, synthetic users, 12 catalog products và historical orders có cả missing IDs. Không đổi `.env`; process-only overrides cô lập QA. Chrome riêng với temporary profile, raw Chrome DevTools Protocol/WebSocket; Network và DOM được thu thập từ ứng dụng thật.

Evidence nằm tại `D:/CTU/CT466E/bookora-reorder-revenue-qa-20261202/`:

- `http-runtime.json`: JWT/CSRF/role/scope, full/partial/all-skipped, Overview/CSV reconciliation, real API responsiveness.
- `browser-reorder-full.json`, `browser-partial-dom.json`, `browser-detail-all-skipped.json`, `browser-list-*-dom.json`: bấm Mua lại thật tại cả hai trang, disabled/loading, dialog và chuyển Cart.
- `browser-cross-tab-rerun.json`: lần kiểm chứng hợp lệ hai tab, quantity 20 ở cả hai.
- `browser-keyboard-rerun.json`: Enter trên Mua lại mở dialog; focus nằm trong ScrollArea, không chỉ đọc tabindex.
- `browser-checkout-after-reorder.json`, `customer-checkout-after-reorder-1024.png`: Checkout dùng current Cart, không phục hồi coupon/địa chỉ đơn cũ.
- `admin-sort-pagination.json`, `admin-variant-dom.json`, `branch-vnpay.json`, `dashboard-*-navigation.json`: admin scopes, sorting/page, detail, Dashboard links.
- `admin-empty-custom.json`, `admin-error-dom.json`, loading/error/empty screenshots; error được inject ở CDP, không sửa BE data để giả trạng thái.
- `browser-network.json`, `browser-network-final.json`: real network responses.

| Viewport | Customer | Admin |
| --- | --- | --- |
| 1440 | List/detail, partial dialog, Cart; screenshot đã xem | KPI/Top 5/table/expanded variants; screenshot đã xem |
| 1024 | List/partial dialog/Checkout; screenshot đã xem | Top/table, Branch Admin, loading/empty/error; screenshot đã xem |
| 768 | List/partial dialog; screenshot đã xem | Top/table; screenshot đã xem |
| 390 | List/partial dialog; screenshot đã xem | Top/table; screenshot đã xem |
| 320 | List/partial dialog; screenshot đã xem | Top/table; screenshot đã xem |

Không overflow ngang toàn trang trong DOM evidence; bảng rộng cuộn ngang bên trong table. Giá tiền hiển thị đầy đủ; lý do dài cuộn trong Dialog; nút Client Green/Admin Navy và cursor-pointer theo components hiện có. Review/Support/Detail không đè nhau. `customer-responsive.json`, `customer-list-responsive.json`, `admin-responsive.json` lưu kích thước thực tế; ảnh `customer-{list,partial}-WIDTH.png`, `admin-products-{top,table}-WIDTH.png` được đọc trực quan.

### Query count và responsiveness

Đã đo bằng Prisma query events trên PostgreSQL QA thật, gọi repository đã build từ source cuối:

| Action | SQL statements | Rows | Thời gian quan sát |
| --- | --- | --- | --- |
| Summary + Top 5 | 1 | Top 5 | 112 ms (connection/cold call) |
| Products limit 3 | 1 | 3/13 | 5 ms |
| Lazy variants | 1 | 2 | 4 ms |

`query-count.json` lưu kết quả. HTTP page + lazy detail trước đó: 184 ms tổng. Không N+1 theo product; FE không tải toàn bộ order items hoặc tất cả variants lúc mở trang. Đây là kiểm tra QA nhỏ, không phải production throughput benchmark.

## Automated checks và regression

Các lệnh thực thi qua RTK wrapper theo instruction môi trường. Kết quả cuối:

| Repo | Command/check | Kết quả thực tế |
| --- | --- | --- |
| FE | `npm test -- --maxWorkers=4 --testTimeout=20000` | **241 suites, 1.241 tests PASS**, 275,55 s ở lần cuối |
| FE | `npx vue-tsc -b` | PASS sau thay đổi source/test cuối |
| FE | `npm run build` | PASS; 6.577 modules; warning chunk >500 kB hiện có |
| FE | `npm run gen:api:local` | PASS, sync backend OpenAPI → Orval/Zod |
| FE | `npm run verify:generated-zod` (trong pipeline) | PASS; 40 Zod files, 288 `zod.ulid`, 0 forbidden patterns |
| BE | `npm test -- --runInBand` | **131 suites, 1.053 tests PASS**, 105,27 s ở lần cuối |
| BE | `npm run test:e2e -- --runInBand --testPathPatterns=reorder-product-revenue-postgres` | **1 suite, 8 PostgreSQL tests PASS** |
| BE | `npm run test:e2e -- --runInBand --testPathPatterns='coupon-upgrade-postgres\|membership-postgres\|flash-sale-http\|order-realtime\|review-http\|serializable-raw-lock-postgres'` | **6 suites, 52 tests PASS** |
| BE | `npm run type-check` | PASS sau source cuối |
| BE | `npm run build` | PASS; SWC 614 files |
| BE | `npm run lint` | PASS |
| BE | `npm run prisma:validate` | PASS |
| BE | `npm run docs:openapi`, `npm run docs:contract`, `npm run docs:lint` | PASS; 257 operations, 319 schemas; 2 explicitly ignored existing OpenAPI lint problems |
| Both | `git diff --check` | PASS |

FE không khai báo lint script riêng. Không thêm lint dependency. Regression đại diện bao gồm Cart/Buy Now/Checkout/Coupon/Flash Sale/History/Review/Membership và analytics trong full suites, cùng 52 integration/e2e tests nêu trên. Không tuyên bố đã chạy tất cả BE e2e suites ngoài danh sách này.

### Failed attempts và rerun

- FE full run đầu: 11 lỗi Pinia do component mới chưa được stub ở test trang cũ, cùng 3 datepicker timeout với timeout mặc định 5 s. Đã sửa isolation/COMPLETED parent guard; targeted Account tests 19/19, datepicker 19/19; full reruns PASS, cuối cùng 1.241/1.241. Giữ `fe-suite-first-attempt.log`.
- PostgreSQL test lần đầu: fixture xóa variant vướng stock FK RESTRICT. Sửa thứ tự cleanup synthetic stock trước variant; rerun 7/7, sau bổ sung Flash Sale case là 8/8 PASS.
- Harness boot: đã sửa TypeScript array inference, CommonJS dynamic AppModule loading và listen dual-stack; HTTP missing branch trả 403 đúng guard, chỉnh assertion từ dự kiến 400. Giữ `http-runtime-failed.json`, kết quả cuối `http-runtime.json` PASS.
- Browser phát hiện page tự reset 1 trong lúc loading và query bị mất khi đổi scope. Đã sửa source, thêm regression tests, browser rerun page 2 và scope query PASS.
- Cross-tab lần đầu tab chưa foreground nên click chưa gửi mutation; `browser-cross-tab.json` không được dùng làm PASS. Lần rerun bringToFront có real mutation và cả hai tab 20 (`browser-cross-tab-rerun.json`).
- Keyboard lần đầu CDP chưa emulated focus, không có activation; giữ `browser-keyboard.json`. Rerun focus emulation + raw Enter/char thật mở dialog, lưu `browser-keyboard-rerun.json`.
- BE lint lần đầu có formatting errors tại files mới/thay đổi; format theo Prettier hiện có rồi lint PASS.
- FE GitNexus lần đầu index workers 2 exit 1 sau skipped-large-OpenAPI warning; retry workers 1 thành công. Log refresh thành công được giữ. Không dùng lần lỗi làm bằng chứng index hoàn tất.

## GitNexus và final review

Đã đọc graph context/flows và chạy upstream impact trước khi sửa các symbol liên quan, đối chiếu callers với source. Pre-edit risks LOW/MEDIUM; không bỏ qua HIGH/CRITICAL warning.

Final code indexes refresh thành công bằng `node .gitnexus/run.cjs analyze --force --index-only --workers 1` (index-only giữ owner instruction files):

- FE: 9.451 nodes / 20.097 edges / 572 clusters / 277 flows.
- BE: 7.933 nodes / 22.979 edges / 485 clusters / 300 flows.

Đã chạy detect_changes cả uncommitted và `scope=compare, base_ref=master`. Aggregate BE **CRITICAL** (36 symbols/23 flows/13 tracked files), FE **MEDIUM** (16 symbols/2 flows/17 tracked files). Đã thông báo cảnh báo cho Owner, xem actual diff và các report/cart dependencies. Graph bao gồm instruction files có sẵn của Owner và đánh dấu một số method cũ sát hunk thêm mới; actual diff xác nhận Overview formulas, Checkout Final Revalidation và Cart operations cũ không bị rewrite. New/untracked files còn được kiểm tra riêng bằng git status/source/tests vì diff graph không thể thay thế việc đọc chúng. `gitnexus-review.json` ghi nhận kết quả; không coi graph là bằng chứng độc lập rằng thay đổi không rủi ro.

## Cleanup và giới hạn thực tế

- Đã dừng đúng QA NestJS 8001 và Vite 5174; owner servers 8000/5173 và PID ban đầu vẫn được giữ.
- Đã đóng Chrome profile riêng và xóa đúng temp directory của mini phase.
- Đã xóa cả runtime QA database và database còn lại từ lần boot lỗi, chỉ với hai tên đã kiểm kê/validate thuộc mini phase. Không còn database prefix của đợt QA; xem `cleanup.json`.
- Giữ evidence và các QA test/harness có thể tái sử dụng; các synthetic IDs trong evidence đã hết hiệu lực sau cleanup.
- Legacy rows mất cả productId và linked variant identity không thể suy ra cùng sản phẩm một cách đáng tin cậy: giữ identity theo từng OrderItem để không gộp nhầm/mất tiền. Không migration/backfill.
- Number response contract hiện có vẫn được dùng sau SQL numeric; không mở rộng phạm vi precision contract toàn hệ thống.
- Browser Checkout chỉ kiểm tra chuyển trang/current cart/coupon/address state; không submit đơn, gọi gateway thanh toán hoặc đặt vận chuyển thật. Final Revalidation được kiểm bằng source và suites hiện có.
- Build warning về chunk size và hai ignored OpenAPI lint problems đã tồn tại, không mở rộng mini phase để xử lý.
- Vite console còn cảnh báo `Extraneous non-props attributes (class)` từ `CartSidebar → BranchSelector` (fragment root, files không thay đổi trong mini phase). Cart/Checkout vẫn hiển thị và thao tác được; ghi nhận để Owner theo dõi riêng.
- Không còn blocker trong phạm vi đã yêu cầu. Các bằng chứng không được diễn giải thành full production load test hoặc toàn bộ tổ hợp browser/payment/shipping.

## Owner manual acceptance ngắn

1. Chạy BE/FE theo workflow hiện có; đăng nhập Customer, chọn storefront branch và mở một đơn COMPLETED của mình.
2. Bấm Mua lại ở danh sách và chi tiết; xác nhận đúng variant/quantity cộng dồn, current price; thử partial/all-unavailable. Xác nhận header Cart và tab khác cập nhật.
3. Vào Checkout từ Cart, chọn địa chỉ/coupon/payment hiện tại theo luồng cũ; kiểm tra final quote trước khi tự quyết định đặt đơn.
4. Đăng nhập System Admin → Dashboard “Xem tất cả” → Theo sản phẩm; thử GLOBAL/selected branch, date/payment, sort/page và expand variant. Xác nhận không có search và Tổng quan/CSV vẫn dùng được.
5. Đăng nhập Branch Admin, xác nhận chỉ assigned branch và Dashboard link giữ ngày/phạm vi. Xem lại 320 px và desktop nếu muốn nghiệm thu UI trên thiết bị riêng.


## Final verification artifact cleanup - 02/12/2026

Owner accepted DONE after reviewing and completing UI/UX adjustments. Archived all **67 original evidence files** outside both repositories at `D:/CTU/CT466E/bookora-reorder-revenue-qa-20261202/`. File counts, sizes and per-file SHA-256 hashes matched before removing the FE evidence directory. See `archive-integrity-manifest.json` in the archive. Two additional metadata files (integrity manifest and repository preservation snapshot) are excluded from the original evidence count. Preserved all source, latest Owner UI edits, unit/integration tests and reusable QA harness. No full suites/benchmarks rerun; no database, dependency or .env changes; no commit/push.
