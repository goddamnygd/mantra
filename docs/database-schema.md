# Schema adapted from martin.sql

The source is a schema draft, not an executable dump: it contains an empty generated
expression, foreign keys without columns, circular/reversed foreign keys, and a
primary-key expression referencing a nonexistent `userid`. These migrations adapt
that draft to Eloquent while retaining the existing Laravel authentication tables.
No SQL data import or database migration has been performed.

## Tables and models

| SQL table       | Laravel table   | Model         |
| --------------- | --------------- | ------------- |
| audit_log       | audit_logs      | AuditLog      |
| categories      | categories      | Category      |
| inventory       | inventories     | Inventory     |
| payment_methods | payment_methods | PaymentMethod |
| product         | products        | Product       |
| purchase_item   | purchase_items  | PurchaseItem  |
| purchases       | purchases       | Purchase      |
| roles           | roles           | Role          |
| sales           | sales           | Sale          |
| supplier        | suppliers       | Supplier      |
| transcations    | transactions    | Transaction   |
| user            | users           | User          |

Every domain table uses an auto-incrementing unsigned bigint `id` primary key and
standard `created_at`/`updated_at` timestamps. Source-specific IDs such as
`product_id`, `roleid`, `supplierid`, and `sales_id` become `id` on their own table;
references use `product_id`, `role_id`, `supplier_id`, etc. Foreign keys reference
those new IDs. This is not a migration for directly importing an existing SQL database.

`categoryname`, `rolename`, `suppliername`, and `method_name` become `name`.
`firstname`/`lastname` become `first_name`/`last_name`, and `addedby` becomes `added_by`.
The pre-existing `Products` class remains as a compatibility alias for `Product`.
The existing pending `create_product_categories_table` migration now creates
`categories`; no separate `product_categories` table is needed.

## Types and relationships

- Monetary strings become decimal columns (10,2 for unit costs/prices; 12,2 for
  totals). They use Eloquent decimal casts, so returned values retain precision.
- Quantities become integers, activity/deletion/admin/employee flags become booleans,
  and phone numbers become strings to preserve `+` signs and leading zeroes.
- `reorder_level` is an unsigned integer. `tenant_id` remains an indexed nullable
  identifier: there is no tenant table in the source.
- Original business dates such as `date_added`, `date_updated`, `purchase_date`,
  and `transaction_date` are retained as nullable datetimes, independently of the
  Eloquent timestamps. Source `created_at`/`updated_at` strings become timestamps.
- A category has products. Inventory belongs to a product and supplier, with
  a unique `(supplier_id, product_id)` pair preserving the source's inventory key.
  Its optional category is retained; callers should keep it consistent with the product.
- Purchases belong to a supplier/user/product and have purchase items. Each item
  belongs to a product. The source's purchase-level `product_id` is retained even
  though line items also identify products.
- Transactions belong to a user and payment method and have sales lines. Each sale
  belongs to a product and user. No sale-to-purchase-item link is inferred from
  the source's empty foreign key.
- Users optionally belong to a role. The reverse `roles.user_id` key is omitted;
  `Role::users()` provides that relationship without creating a circular assignment.
  Role `admin`/`employee` flags are stored only; authorization policies are not added.
- Supplier `created_by`/`updated_by` become nullable user foreign keys; the source
  incorrectly typed `updated_by` as a datetime. Audit entries belong to a user;
  `record_id` remains a generic identifier because the source gives no target table.
- Product `name`, `sku`, `stockcode`, and `price` from the existing pending migration
  are retained as nullable fields, with SKU/stockcode uniqueness preserved.
- Users retain `name`, unique email, password, 2FA, passkeys, and other auth fields.
  New profile fields and `role_id` are nullable so existing registration still works.
  Active/deleted flags default to true/false. Role, tenant, and audit assignment fields
  are intentionally excluded from public mass assignment on User.

Foreign keys restrict deletion of referenced business records, except purchase
items cascade when their parent purchase is deleted. Nullable audit-author fields
(`added_by`, `updated_by`, `created_by`) are set to null when that user is deleted.
Users with purchases, transactions, sales, or audit entries cannot be deleted until
those records are handled. Deletion/archive policy can be adapted when those flows
are implemented.

## Migration lifecycle

The four business migrations were pending when inspected; they were corrected in
place. All previously applied auth/framework migrations remain unchanged. Later
migrations add user fields, create commerce tables, and attach foreign keys that
need tables created later in the existing migration order. Rollback removes those
foreign keys before dropping referenced tables.

Review the schema, then run migrations against the desired database using the
project's PHP executable:

```sh
/Applications/MAMP/bin/php/php8.3.0/bin/php artisan migrate
```

Do not use `migrate:fresh` on your working database. Model/date casts do not enforce
business rules such as stock availability, total calculations, or access control;
those belong in the application layer.
