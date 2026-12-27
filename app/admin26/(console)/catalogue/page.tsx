import { PageHeading } from '@/components/admin/admin-ui'
import { deleteCatalogueEntry, saveCatalogueEntry } from '@/lib/actions/admin-store'
import { getCatalogueAdminData } from '@/lib/admin/queries'

type Row = Record<string, unknown>
type Field = { key: string; label: string; type?: 'textarea' | 'number' | 'checkbox' | 'select'; options?: { value: string; label: string }[] }

function value(row: Row | undefined, key: string): string {
  const item = row?.[key]
  return item === null || item === undefined ? '' : String(item)
}

function EntryForm({ table, row, fields }: { table: string; row?: Row; fields: Field[] }) {
  const id = value(row, table === 'store_departments' ? 'slug' : 'id')
  return (
    <form action={saveCatalogueEntry} className="admin-surface flex flex-col gap-3 p-4">
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map((field) => (
          <label key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : undefined}>
            <span className="admin-field-label">{field.label}</span>
            {field.type === 'textarea' ? (
              <textarea name={field.key} rows={3} defaultValue={value(row, field.key)} className="admin-field" />
            ) : field.type === 'checkbox' ? (
              <span className="flex h-11 items-center gap-2 text-sm text-[var(--admin-text)]">
                <input type="checkbox" name={field.key} defaultChecked={value(row, field.key) === 'true'} className="size-4 accent-[var(--admin-brand)]" />
                Active
              </span>
            ) : field.type === 'select' ? (
              <select name={field.key} defaultValue={value(row, field.key)} className="admin-field">
                <option value="">Select…</option>
                {(field.options ?? []).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            ) : (
              <input name={field.key} type={field.type ?? 'text'} defaultValue={value(row, field.key)} className="admin-field" />
            )}
          </label>
        ))}
      </div>
      <button type="submit" className="admin-btn admin-btn-sm w-fit">{row ? 'Save changes' : 'Add entry'}</button>
    </form>
  )
}

function Section({ title, table, rows, fields }: { title: string; table: string; rows: Row[]; fields: Field[] }) {
  return (
    <section className="flex flex-col gap-3" aria-labelledby={`${table}-heading`}>
      <div>
        <h2 id={`${table}-heading`} className="text-base font-bold text-[var(--admin-text)]">{title}</h2>
        <p className="mt-1 text-xs text-[var(--admin-muted)]">Changes are saved directly to the connected database.</p>
      </div>
      <EntryForm table={table} fields={fields} />
      {rows.map((row) => (
        <details key={value(row, table === 'store_departments' ? 'slug' : 'id')} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between rounded-2xl border border-[var(--admin-border)] bg-[var(--admin-surface)] px-4 py-3 text-sm font-semibold text-[var(--admin-text)] shadow-sm transition hover:border-[var(--admin-brand)] [&::-webkit-details-marker]:hidden">
            <span className="truncate">{value(row, 'name') || value(row, 'slug') || value(row, 'id')}</span>
            <span className="ml-3 shrink-0 text-xs font-normal text-[var(--admin-muted)] group-open:text-[var(--admin-brand)]">Edit entry <span aria-hidden>⌄</span></span>
          </summary>
          <div className="mt-2 flex flex-col gap-2">
            <EntryForm table={table} row={row} fields={fields} />
            <form action={deleteCatalogueEntry} className="-mt-1 ml-4">
              <input type="hidden" name="table" value={table} />
              <input type="hidden" name="id" value={value(row, table === 'store_departments' ? 'slug' : 'id')} />
              <button type="submit" className="text-xs text-[#ffb4a2] hover:underline">Delete this entry</button>
            </form>
          </div>
        </details>
      ))}
    </section>
  )
}

export default async function CatalogueSetupPage({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string; error?: string }> }) {
  const params = await searchParams
  const data = await getCatalogueAdminData()
  const categoryOptions = data.styleCategories.map((row) => ({ value: value(row, 'id'), label: value(row, 'name') }))

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <PageHeading kicker="Catalogue" title="Catalogue setup" description="Manage the departments, categories, styles and payment instructions used by the store." />
      {params.error ? <p role="alert" className="rounded-2xl border border-[rgba(240,96,63,0.4)] bg-[rgba(240,96,63,0.12)] px-4 py-3 text-sm text-[#ffb9a8]">{params.error}</p> : null}
      {params.saved || params.deleted ? <p className="rounded-2xl border border-[rgba(69,209,155,0.4)] bg-[rgba(69,209,155,0.12)] px-4 py-3 text-sm text-[#8fe8c4]">Catalogue updated.</p> : null}
      <Section title="Store departments" table="store_departments" rows={data.departments} fields={[{ key: 'slug', label: 'Slug' }, { key: 'name', label: 'Name' }, { key: 'blurb', label: 'Short description' }, { key: 'image_url', label: 'Image URL' }, { key: 'display_order', label: 'Display order', type: 'number' }]} />
      <Section title="Product categories" table="product_categories" rows={data.productCategories} fields={[{ key: 'name', label: 'Name' }, { key: 'slug', label: 'Slug' }, { key: 'description', label: 'Description', type: 'textarea' }, { key: 'image_url', label: 'Image URL' }, { key: 'display_order', label: 'Display order', type: 'number' }]} />
      <Section title="Fabric categories" table="fabric_categories" rows={data.fabricCategories} fields={[{ key: 'name', label: 'Name' }, { key: 'description', label: 'Description', type: 'textarea' }]} />
      <Section title="Style categories" table="style_categories" rows={data.styleCategories} fields={[{ key: 'name', label: 'Name' }, { key: 'description', label: 'Description', type: 'textarea' }]} />
      <Section title="Styles" table="styles" rows={data.styles} fields={[{ key: 'name', label: 'Name' }, { key: 'category_id', label: 'Style category', type: 'select', options: categoryOptions }, { key: 'description', label: 'Description', type: 'textarea' }, { key: 'difficulty_level', label: 'Difficulty' }, { key: 'estimated_time', label: 'Estimated time', type: 'number' }]} />
      <Section title="Payment instructions" table="payment_instructions" rows={data.paymentInstructions} fields={[{ key: 'bank_name', label: 'Bank name' }, { key: 'account_holder_name', label: 'Account holder' }, { key: 'account_number', label: 'Account number' }, { key: 'account_type', label: 'Account type' }, { key: 'routing_code', label: 'Routing code' }, { key: 'is_active', label: 'Status', type: 'checkbox' }, { key: 'additional_instructions', label: 'Additional instructions', type: 'textarea' }]} />
    </div>
  )
}
