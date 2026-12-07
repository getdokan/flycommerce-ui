import * as React from "react"
import {
  FiDownload as DownloadIcon,
  FiPlus as PlusIcon,
  FiTrash2 as Trash2Icon,
  FiUpload as UploadIcon,
} from "react-icons/fi"
import { LuEllipsis as EllipsisIcon } from "react-icons/lu"
import { toast } from "sonner"

import {
  ActivityFeed,
  BulkBar,
  Button,
  Card,
  CardBrandIcon,
  CardContent,
  Checkbox,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  DataTable,
  DataTablePagination,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Field,
  FieldDescription,
  FieldLabel,
  Icon,
  ICON_GROUPS,
  ActiveFilters,
  Label,
  Avatar,
  AvatarFallback,
  FacetFilter,
  MediaCell,
  MIRRORED_ICONS,
  PageHeader,
  PageHeaderActions,
  PageHeaderBack,
  PageHeaderContent,
  PageHeaderDescription,
  PageHeaderTitle,
  P3_GLYPHS,
  P3IconProvider,
  RowActionsMenu,
  SaveBar,
  SearchInput,
  SegmentedControl,
  SegmentedControlItem,
  SettingsNav,
  StatusBadge,
  Switch,
  SwitchField,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Table,
  TableBody,
  TableCell,
  TableFilters,
  TableHead,
  TableHeader,
  TableRow,
  Timeline,
  TimelineDescription,
  TimelineHeader,
  TimelineItem,
  TimelineTime,
  TimelineTitle,
  type ActivityFeedEntry,
  type ColumnDef,
  type FilterField,
  type FilterValues,
  type NumberRange,
  type RowSelectionState,
  type IconName,
  type SettingsNavGroup,
  type StatusTone,
  PeriodMenu,
  type PeriodRange,
  type RowActionsMenuItem,
  type BulkBarPageState,
} from "@/index"
import { TimelineReleaseHistory } from "./timeline-release-demo"

type Product = {
  id: string
  name: string
  vendor: string
  image?: string
  price: number
  stock: number
  status: "Published" | "Draft" | "Pending"
  featured: boolean
}

const VENDORS = [
  "GreenVita",
  "Gaïa",
  "Como Kitchen",
  "The Hip Fish",
  "Disfrutar",
]
const NAMES = [
  "MacBook Air Retina 12-inch",
  "MVMTH Classical Leather Watch",
  "NYX Beauty Palette 12",
  "Baxter Care Hair Kit",
  "Samsung VR Headset",
  "Aveeno Body Shower 450ml",
  "Ciate Palemore Lipstick",
  "B&O Play Mini Speaker",
]
const STATUSES: Product["status"][] = [
  "Published",
  "Draft",
  "Published",
  "Pending",
]

const PRODUCTS: Product[] = Array.from({ length: 120 }, (_, i) => ({
  id: String(i + 1),
  name: `${NAMES[i % NAMES.length]}${i >= NAMES.length ? ` #${Math.floor(i / NAMES.length) + 1}` : ""}`,
  vendor: VENDORS[i % VENDORS.length],
  // Every seventh product has no photo, to show the fallback.
  image: i % 7 === 6 ? undefined : `https://picsum.photos/seed/fc-${i}/80/80`,
  price: Math.round((5 + ((i * 37) % 120) + (i % 7) * 0.33) * 100) / 100,
  stock: (i * 13) % 5 === 0 ? 0 : 5 + ((i * 17) % 60),
  status: STATUSES[i % STATUSES.length],
  featured: i % 3 === 0,
}))

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const productColumns: ColumnDef<Product, unknown>[] = [
  {
    accessorKey: "name",
    header: "Product",
    cell: ({ row }) => (
      <MediaCell
        src={row.original.image}
        title={row.original.name}
        description={`by ${row.original.vendor}`}
        className="max-w-72"
      />
    ),
  },
  {
    accessorKey: "price",
    header: "Price",
    meta: { align: "end" },
    cell: ({ row }) => money.format(row.original.price),
  },
  {
    accessorKey: "stock",
    header: "Stock",
    cell: ({ row }) =>
      row.original.stock > 0 ? (
        <StatusBadge status="In stock">
          {row.original.stock} in stock
        </StatusBadge>
      ) : (
        <StatusBadge status="Out of stock" />
      ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    id: "actions",
    enableSorting: false,
    meta: { align: "end" },
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <RowActionsMenu
        label={`Actions for ${row.original.name}`}
        items={[
          { label: "Edit" },
          { label: "Duplicate" },
          { label: "Delete", destructive: true, separatorBefore: true },
        ]}
      />
    ),
  },
]

const productFilters: FilterField[] = [
  {
    key: "stock",
    label: "Stock",
    type: "select",
    options: [
      { value: "in", label: "In stock" },
      { value: "out", label: "Out of stock" },
    ],
  },
  {
    key: "vendor",
    label: "Vendor",
    type: "multi",
    options: VENDORS.map((v) => ({ value: v, label: v })),
  },
  { key: "price", label: "Price", type: "range", prefix: "$", min: 0 },
  { key: "created", label: "Created", type: "date-range" },
  {
    key: "featured",
    label: "Featured",
    type: "boolean",
    description: "Only featured products",
  },
]

export function DataTableDemo() {
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState("all")
  const [filters, setFilters] = React.useState<FilterValues>({})
  // Page links carry ?page=, so a page opened in a new tab starts there.
  const [page, setPage] = React.useState(
    () => Number(new URLSearchParams(window.location.search).get("page")) || 1
  )
  const [pageSize, setPageSize] = React.useState(10)
  const [loading, setLoading] = React.useState(false)
  const [refreshing, setRefreshing] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const [confirmIds, setConfirmIds] = React.useState<string[] | null>(null)

  const price = filters.price as NumberRange | undefined
  const vendors = filters.vendor as string[] | undefined
  const filtered = PRODUCTS.filter(
    (p) =>
      (status === "all" || p.status.toLowerCase() === status) &&
      p.name.toLowerCase().includes(query.toLowerCase()) &&
      (!filters.stock ||
        (filters.stock === "in" ? p.stock > 0 : p.stock === 0)) &&
      (!vendors?.length || vendors.includes(p.vendor)) &&
      (price?.min === undefined || p.price >= price.min) &&
      (price?.max === undefined || p.price <= price.max) &&
      (!filters.featured || p.featured)
  )
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize)
  const applyFilters = (next: FilterValues) => {
    setFilters(next)
    setPage(1)
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <label className="flex items-center gap-2">
          <Switch checked={loading} onCheckedChange={setLoading} /> Loading
        </label>
        <label className="flex items-center gap-2">
          <Switch checked={refreshing} onCheckedChange={setRefreshing} />{" "}
          Refreshing
        </label>
        <label className="flex items-center gap-2">
          <Switch checked={failed} onCheckedChange={setFailed} /> Error
        </label>
        <span>Search for “zzz” to see the empty state.</span>
      </div>
      <Tabs
        value={status}
        onValueChange={(value) => {
          setStatus(value)
          setPage(1)
        }}
        className="min-w-0 gap-4"
      >
        <TabsList>
          <TabsTrigger value="all">All products</TabsTrigger>
          <TabsTrigger value="published">Published</TabsTrigger>
          <TabsTrigger value="draft">Draft</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
        </TabsList>
        {/* The table is the tab panel, so each tab controls something. */}
        <TabsContent value={status} className="min-w-0">
          <DataTable
            columns={productColumns}
            data={pageRows}
            getRowId={(row) => row.id}
            getRowLabel={(row) => row.name}
            loading={loading}
            refreshing={refreshing}
            error={
              failed ? (
                <span className="flex flex-col items-center gap-3">
                  The server didn&apos;t respond.
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setFailed(false)}
                  >
                    Try again
                  </Button>
                </span>
              ) : undefined
            }
            sortable
            enableRowSelection
            onRowClick={(row) => toast(`Open ${row.name}`)}
            getRowHref={(row) => `?product=${row.id}#data-table`}
            toolbar={
              <>
                <SearchInput
                  containerClassName="w-full sm:w-72"
                  placeholder="Search products"
                  onSearch={(value) => {
                    setQuery(value)
                    setPage(1)
                  }}
                />
                <div className="ms-auto flex gap-2">
                  <Button variant="outline" size="sm">
                    <DownloadIcon /> Import
                  </Button>
                  <Button variant="outline" size="sm">
                    <UploadIcon /> Export
                  </Button>
                  <TableFilters
                    fields={productFilters}
                    value={filters}
                    onValueChange={applyFilters}
                  />
                </div>
              </>
            }
            subToolbar={
              <ActiveFilters
                fields={productFilters}
                value={filters}
                onValueChange={applyFilters}
              />
            }
            bulkActions={(selected) => (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => setConfirmIds(selected.map((p) => p.id))}
              >
                <Trash2Icon /> Delete
              </Button>
            )}
            pagination={{
              page,
              pageSize,
              total: filtered.length,
              onPageChange: setPage,
              onPageSizeChange: (size) => {
                setPageSize(size)
                setPage(1)
              },
              showPageNumbers: true,
              getPageHref: (page) => `?page=${page}#data-table`,
            }}
            labels={{ pagination: "Products pagination" }}
          />
        </TabsContent>
      </Tabs>
      <ConfirmDialog
        open={confirmIds !== null}
        onOpenChange={(open) => !open && setConfirmIds(null)}
        title={`Delete ${confirmIds?.length ?? 0} ${confirmIds?.length === 1 ? "product" : "products"}?`}
        description="They are removed from your catalog and can't be restored."
        confirmLabel="Delete"
        destructive
        onConfirm={async () => {
          await new Promise((resolve) => setTimeout(resolve, 900))
          toast.success(
            `${confirmIds?.length} ${confirmIds?.length === 1 ? "product" : "products"} deleted`
          )
        }}
      />
    </div>
  )
}

type Category = {
  id: string
  name: string
  image?: string
  products: number
  status: "Published" | "Draft"
  children?: Category[]
}

const CATEGORIES: Category[] = [
  {
    id: "c1",
    name: "Toys Kid",
    image: "https://picsum.photos/seed/fc-cat-1/80/80",
    products: 24,
    status: "Published",
    children: [
      {
        id: "c1a",
        name: "Wireless Charging Pad",
        products: 180,
        status: "Published",
      },
      {
        id: "c1b",
        name: "Abstract Art",
        image: "https://picsum.photos/seed/fc-cat-2/80/80",
        products: 423,
        status: "Published",
        children: [
          {
            id: "c1b1",
            name: "Personalized Leather",
            products: 734,
            status: "Draft",
          },
        ],
      },
    ],
  },
  {
    id: "c2",
    name: "Eco-Friendly Toothbrush",
    image: "https://picsum.photos/seed/fc-cat-3/80/80",
    products: 0,
    status: "Published",
  },
  { id: "c3", name: "Custom Dog Collar", products: 56, status: "Draft" },
]

const categoryColumns: ColumnDef<Category, unknown>[] = [
  {
    accessorKey: "name",
    header: "Category",
    cell: ({ row }) => (
      <MediaCell src={row.original.image} title={row.original.name} size={32} />
    ),
  },
  {
    accessorKey: "products",
    header: "Products",
    meta: { align: "end" },
    cell: ({ row }) =>
      row.original.products === 0 ? "No products" : row.original.products,
  },
  {
    accessorKey: "status",
    header: "Visibility",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
]

export function DataTableListDemo() {
  return (
    <DataTable
      variant="list"
      columns={productColumns}
      data={PRODUCTS.slice(0, 6)}
      getRowId={(row) => row.id}
      onRowClick={() => {}}
      toolbar={
        <SearchInput
          containerClassName="w-full sm:w-72"
          placeholder="Search products"
        />
      }
    />
  )
}

export function DataTableTreeDemo() {
  return (
    <DataTable
      columns={categoryColumns}
      data={CATEGORIES}
      getRowId={(row) => row.id}
      getSubRows={(row) => row.children}
      defaultExpanded={true}
      toolbar={
        <SearchInput
          containerClassName="w-full sm:w-72"
          placeholder="Search categories"
        />
      }
    />
  )
}

export function DataTableTreeLinesDemo() {
  return (
    <DataTable
      variant="list"
      treeLines
      columns={categoryColumns}
      data={CATEGORIES}
      getRowId={(row) => row.id}
      getSubRows={(row) => row.children}
      defaultExpanded={true}
    />
  )
}

export function DataTableSelectionDemo() {
  const pageSize = 5
  const [query, setQuery] = React.useState("")
  const [page, setPage] = React.useState(1)
  const [deleted, setDeleted] = React.useState<ReadonlySet<string>>(new Set())
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})
  const filtered = PRODUCTS.filter(
    (p) =>
      !deleted.has(p.id) && p.name.toLowerCase().includes(query.toLowerCase())
  )
  const current = Math.min(page, Math.ceil(filtered.length / pageSize) || 1)

  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        Tick rows on two pages: the count and Delete cover both. A new search
        clears the selection.
      </p>
      <DataTable
        columns={productColumns}
        data={filtered.slice((current - 1) * pageSize, current * pageSize)}
        getRowId={(row) => row.id}
        enableRowSelection
        crossPageSelection
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        toolbar={
          <SearchInput
            containerClassName="w-full sm:w-72"
            placeholder="Search products"
            onSearch={(value) => {
              setQuery(value)
              setPage(1)
              setRowSelection({})
            }}
          />
        }
        bulkActions={(_, clear, ids) => (
          <Button
            size="sm"
            variant="destructive"
            onClick={() => {
              setDeleted(new Set([...deleted, ...ids]))
              clear()
              toast.success(
                `${ids.length} ${ids.length === 1 ? "product" : "products"} deleted`
              )
            }}
          >
            <Trash2Icon /> Delete
          </Button>
        )}
        pagination={{
          page: current,
          pageSize,
          total: filtered.length,
          onPageChange: setPage,
          showPageNumbers: true,
        }}
      />
    </div>
  )
}

export function PageHeaderDemo() {
  return (
    <div className="w-full rounded-lg bg-page p-5">
      <PageHeader className="mb-0">
        <PageHeaderBack href="#page-header">Products</PageHeaderBack>
        <PageHeaderContent>
          <PageHeaderTitle>Add product</PageHeaderTitle>
          <PageHeaderDescription>
            Name, price and stock. You can publish it now or save a draft.
          </PageHeaderDescription>
        </PageHeaderContent>
        <PageHeaderActions>
          <Button variant="outline">Save as draft</Button>
          <Button>
            <PlusIcon /> Create product
          </Button>
        </PageHeaderActions>
      </PageHeader>
    </div>
  )
}

export function SaveBarDemo() {
  const [dirty, setDirty] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  return (
    <div className="flex items-center gap-2">
      <Switch id="dirty" checked={dirty} onCheckedChange={setDirty} />
      <Label htmlFor="dirty">Simulate unsaved changes</Label>
      <SaveBar
        open={dirty}
        loading={saving}
        onDiscard={() => setDirty(false)}
        onSave={async () => {
          setSaving(true)
          await new Promise((resolve) => setTimeout(resolve, 900))
          setSaving(false)
          setDirty(false)
          toast.success("Settings saved")
        }}
        saveMenu={
          <DropdownMenuItem
            onSelect={() => {
              setDirty(false)
              toast.success("Saved and published")
            }}
          >
            Save and publish
          </DropdownMenuItem>
        }
      />
    </div>
  )
}

export function SaveBarPillDemo() {
  const [dirty, setDirty] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  return (
    <div className="flex items-center gap-2">
      <Switch id="dirty-pill" checked={dirty} onCheckedChange={setDirty} />
      <Label htmlFor="dirty-pill">Simulate unsaved changes</Label>
      <SaveBar
        shape="pill"
        open={dirty}
        loading={saving}
        saveLabel="Save product"
        onDiscard={() => setDirty(false)}
        onSave={async () => {
          setSaving(true)
          await new Promise((resolve) => setTimeout(resolve, 900))
          setSaving(false)
          setDirty(false)
          toast.success("Product saved")
        }}
      />
    </div>
  )
}

const SETTINGS_GROUPS: SettingsNavGroup[] = [
  {
    id: "store",
    label: "Store",
    items: [
      {
        id: "general",
        label: "General",
        href: "#settings-nav",
        icon: "storefront",
      },
      {
        id: "brand",
        label: "Brand & appearance",
        href: "#settings-nav",
        icon: "brandAppearance",
        keywords: ["logo", "colors"],
      },
      {
        id: "domains",
        label: "Domains",
        href: "#settings-nav",
        icon: "domains",
        keywords: ["url", "dns"],
      },
    ],
  },
  {
    id: "selling",
    label: "Selling",
    items: [
      {
        id: "checkout",
        label: "Checkout",
        href: "#settings-nav",
        icon: "orders",
      },
      {
        id: "payments",
        label: "Payments",
        href: "#settings-nav",
        icon: "payments",
        keywords: ["stripe", "paypal"],
      },
      {
        id: "taxes",
        label: "Taxes",
        href: "#settings-nav",
        icon: "taxes",
        keywords: ["vat", "gst"],
      },
    ],
  },
  {
    id: "fulfilment",
    label: "Shipping & delivery",
    items: [
      {
        id: "shipping",
        label: "Shipping",
        href: "#settings-nav",
        icon: "shipping",
      },
      {
        id: "delivery",
        label: "Local delivery",
        href: "#settings-nav",
        icon: "delivery",
      },
    ],
  },
  {
    id: "account",
    label: "Account",
    items: [
      {
        id: "team",
        label: "Team",
        href: "#settings-nav",
        icon: "team",
        keywords: ["staff", "invite"],
      },
      {
        id: "billing",
        label: "Plan & billing",
        href: "#settings-nav",
        icon: "billing",
        keywords: ["subscription"],
      },
      {
        id: "notifications",
        label: "Notifications",
        href: "#settings-nav",
        icon: "notifications",
        keywords: ["email"],
      },
    ],
  },
]

export function SettingsNavDemo() {
  const [activeId, setActiveId] = React.useState("taxes")
  const active = SETTINGS_GROUPS.flatMap((group) => group.items).find(
    (item) => item.id === activeId
  )
  return (
    <div className="w-full rounded-lg bg-page p-3">
      <SettingsNav
        groups={SETTINGS_GROUPS}
        activeId={activeId}
        shortcutKey="f"
        renderLink={(item, props) => (
          <a
            {...props}
            onClick={(event) => {
              event.preventDefault()
              setActiveId(item.id)
            }}
          />
        )}
        onNavigate={(item) => setActiveId(item.id)}
      >
        <Card>
          <CardHeader className="border-b">
            <CardTitle>{active?.label}</CardTitle>
            <CardDescription>
              The page for the selected setting renders here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SwitchField
              title="Show prices with tax"
              description="Customers see tax-inclusive prices in the store."
              defaultChecked
            />
            <SwitchField
              title="Charge tax on shipping"
              description="Apply the same rate to shipping fees."
            />
          </CardContent>
        </Card>
      </SettingsNav>
    </div>
  )
}

export function ConfirmDialogDemo() {
  const more = React.useRef<HTMLButtonElement>(null)
  const [voiding, setVoiding] = React.useState(false)
  return (
    <div className="flex flex-wrap gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button ref={more} variant="outline">
            Opened from a menu
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setVoiding(true)}
          >
            Void invoice
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={voiding}
        onOpenChange={setVoiding}
        returnFocusTo={more}
        title="Void invoice INV-1002?"
        description="Focus goes back to the menu button when this closes."
        confirmLabel="Void invoice"
        destructive
        onConfirm={() => {
          toast.success("Invoice voided")
        }}
      />
      <ConfirmDialog
        trigger={<Button variant="outline">Publish store</Button>}
        title="Publish your store?"
        description="Customers will be able to find and buy your products."
        confirmLabel="Publish"
        onConfirm={() => {
          toast.success("Store published")
        }}
      />
      <ConfirmDialog
        trigger={
          <Button variant="destructive">
            <Trash2Icon /> Delete product
          </Button>
        }
        title="Delete this product?"
        description="It is removed from your catalog. This waits a second to show the loading state."
        confirmLabel="Delete"
        destructive
        onConfirm={async () => {
          await new Promise((resolve) => setTimeout(resolve, 1000))
          toast.success("Product deleted")
        }}
      />
      <ConfirmDialog
        trigger={<Button variant="destructive">Delete store</Button>}
        title="Delete Trendy Store?"
        description="All products, orders and customers are deleted permanently."
        confirmLabel="Delete store"
        destructive
        confirmText="Trendy Store"
        onConfirm={() => {
          toast.success("Store deleted")
        }}
      />
      <ConfirmDialog
        trigger={<Button variant="destructive">Remove member</Button>}
        title="Remove Amina Rahman?"
        description="They lose access straight away and their seat is freed. Orders and notes they added stay."
        acknowledgeLabel="I am sure I want to remove them"
        confirmLabel="Yes, remove"
        destructive
        onConfirm={() => {
          toast.success("Amina Rahman removed")
        }}
      />
      <ConfirmDialog
        trigger={<Button variant="outline">Delete Maison</Button>}
        title="Maison can't be deleted"
        description="2 vendors are on this plan. Move them to another plan first, or hide it so no one new can choose it."
        confirmLabel="Close"
        hideCancel
        onConfirm={() => {}}
      >
        <ul className="space-y-1 text-sm">
          <li>Bastide Homme</li>
          <li>Sable &amp; Thorne</li>
        </ul>
      </ConfirmDialog>
    </div>
  )
}

export function SearchInputDemo() {
  const [last, setLast] = React.useState("")
  const [query, setQuery] = React.useState("")
  return (
    <div className="flex w-full flex-col gap-5 sm:w-80">
      <div className="flex flex-col gap-2">
        <SearchInput placeholder="Search products" onSearch={setLast} />
        <span className="text-xs text-muted-foreground">
          onSearch (after typing pauses): {last ? `“${last}”` : "—"}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        <SearchInput
          placeholder="Search orders"
          searchOn="enter"
          onSearch={setQuery}
          onClear={() => toast("Search cleared")}
        />
        <span className="text-xs text-muted-foreground">
          searchOn="enter" (press Enter): {query ? `“${query}”` : "—"}
        </span>
      </div>
    </div>
  )
}

export function SegmentedControlDemo() {
  const [units, setUnits] = React.useState("metric")
  return (
    <div className="flex w-full flex-col gap-6">
      <Field className="w-full sm:w-80">
        <FieldLabel id="unit-system-label">Unit system</FieldLabel>
        <SegmentedControl
          aria-labelledby="unit-system-label"
          aria-describedby="unit-system-description"
          value={units}
          onValueChange={setUnits}
        >
          <SegmentedControlItem value="metric">Metric</SegmentedControlItem>
          <SegmentedControlItem value="imperial">Imperial</SegmentedControlItem>
        </SegmentedControl>
        <FieldDescription id="unit-system-description">
          {units === "metric"
            ? "Weights in kilograms, dimensions in centimetres."
            : "Weights in pounds, dimensions in inches."}
        </FieldDescription>
      </Field>
      <Field className="w-full sm:w-80">
        <FieldLabel id="weight-unit-label">Default weight unit</FieldLabel>
        <SegmentedControl
          size="sm"
          aria-labelledby="weight-unit-label"
          defaultValue="kg"
        >
          <SegmentedControlItem value="g">g</SegmentedControlItem>
          <SegmentedControlItem value="kg">kg</SegmentedControlItem>
          <SegmentedControlItem value="lb">lb</SegmentedControlItem>
          <SegmentedControlItem value="oz" disabled>
            oz
          </SegmentedControlItem>
        </SegmentedControl>
      </Field>
      <Field className="w-full sm:w-80">
        <FieldLabel id="tax-display-label">Prices shown</FieldLabel>
        <SegmentedControl
          aria-labelledby="tax-display-label"
          aria-describedby="tax-display-description"
          defaultValue="incl"
          disabled
        >
          <SegmentedControlItem value="incl">
            Including tax
          </SegmentedControlItem>
          <SegmentedControlItem value="excl">
            Excluding tax
          </SegmentedControlItem>
        </SegmentedControl>
        <FieldDescription id="tax-display-description">
          Set by your store&apos;s tax region.
        </FieldDescription>
      </Field>
    </div>
  )
}

const ORDER_STATUSES = [
  { value: "on_hold", label: "On hold" },
  { value: "partially_paid", label: "Partially paid" },
  { value: "partially-refunded", label: "Partially refunded" },
  { value: "ready_for_pickup", label: "Ready for pickup" },
  { value: "partial", label: "Partial" },
  { value: "awaiting_shipment", label: "Awaiting shipment" },
]
const ORDER_TONES: Record<string, StatusTone> = { awaiting_shipment: "default" }

const VENDOR_OPTIONS = [
  { value: "opaline", label: "Opaline Parfums", count: 61 },
  { value: "fashion-bd", label: "Fashion BD", count: 34 },
  { value: "north-tea", label: "North Tea Co.", count: 12 },
].map((option) => ({
  ...option,
  media: (
    <Avatar size="sm">
      <AvatarFallback colorFrom={option.value}>
        {option.label
          .split(" ")
          .slice(0, 2)
          .map((word) => word[0])
          .join("")}
      </AvatarFallback>
    </Avatar>
  ),
}))

// A marketplace's long vendor list, for the searchable filter.
const MANY_VENDORS = [
  "Atelier Noor",
  "Bastide Homme",
  "Café Noir",
  "Dhaka Loom",
  "Élan Studio",
  "Fern & Fable",
  "Gold Thread",
  "Halden Studio",
  "Indigo Row",
  "Jute Works",
  "Kantha House",
  "Lumen Lab",
  "Margaux Hale",
  "Nakshi Craft",
  "Opaline Parfums",
  "Paper Moon",
  "Quill & Ink",
  "Rosewood Co.",
  "Saffron Kitchen",
  "Tide Pool",
  "Umber Goods",
  "Velvet Hour",
  "Willow Bay",
  "Xylo Toys",
  "Yarrow Botanics",
  "Zephyr Home",
  "Amber Fields",
  "Birch & Bone",
  "Coral Reef",
  "Dune Leather",
  "Ember Candle",
  "Fable Books",
  "Grove Tea",
  "Harbor Supply",
  "Iris Ceramics",
  "Juniper Skin",
  "Kiln & Clay",
  "Lark Audio",
  "Moss Garden",
  "Nimbus Bags",
  "Olive Press",
  "Pebble Kids",
  "Quarry Stone",
  "Raven Ink",
  "Sage Apothecary",
  "Thistle Linen",
  "Upland Coffee",
  "Vale Optics",
  "Wren Jewelry",
  "Yew Furniture",
  "Zinnia Florals",
  "Aster Knits",
  "Bramble Bakery",
  "Cinder Grill",
  "Delta Bikes",
  "Echo Vinyl",
  "Flint Tools",
  "Garnet Wine",
  "Heron Outdoor",
  "Ivy Prints",
]
  .sort((a, b) => a.localeCompare(b))
  .map((label, index) => ({
    value: String(index + 1),
    label,
    count: ((index * 7) % 23) + 1,
  }))

export function FacetFilterDemo() {
  const [seller, setSeller] = React.useState<string | null>(null)
  const [payment, setPayment] = React.useState<string[]>(["paid"])
  const [vendor, setVendor] = React.useState<string[]>([])
  const [status, setStatus] = React.useState<string[]>([])
  const [type, setType] = React.useState<string | null>(null)
  const [month, setMonth] = React.useState<string | null>("2026-10")
  const [category, setCategory] = React.useState<string | null>(null)
  // Counts are fetched only while the menu is open; here they appear once it opens.
  const [counting, setCounting] = React.useState(false)
  return (
    <div className="flex flex-wrap gap-2">
      <FacetFilter
        mode="single"
        searchable
        label="Vendor"
        heading="Sold by"
        icon={<Icon name="vendors" />}
        allLabel="All vendors"
        allCount={MANY_VENDORS.reduce((sum, vendor) => sum + vendor.count, 0)}
        options={MANY_VENDORS}
        value={seller}
        onValueChange={setSeller}
        labels={{ search: "Search vendors", noResults: "No vendors found" }}
      />
      <FacetFilter
        mode="single"
        label="Category"
        icon={<Icon name="categories" />}
        allLabel="All categories"
        allCount={23}
        options={[
          { value: "shoes", label: "Shoes", count: 14 },
          { value: "sneakers", label: "Sneakers", count: 2, depth: 1 },
          { value: "high-tops", label: "High-tops", count: 1, depth: 2 },
          { value: "boots", label: "Boots", count: 5, depth: 1 },
          { value: "home", label: "Home", count: 9 },
          { value: "vases", label: "Vases", count: 4, depth: 1 },
        ]}
        value={category}
        onValueChange={setCategory}
      />
      <FacetFilter
        mode="single"
        label="Type"
        icon={<Icon name="media" />}
        allLabel="All types"
        allCount={1214}
        options={[
          { value: "images", label: "Images", count: 1180 },
          { value: "videos", label: "Videos", count: 22 },
          { value: "documents", label: "Documents", count: 12 },
        ]}
        value={type}
        onValueChange={setType}
      />
      <FacetFilter
        mode="single"
        label="Date"
        heading="Uploaded"
        icon={<Icon name="period" />}
        allLabel="All dates"
        options={[
          { value: "2026-10", label: "October 2026", count: 48 },
          { value: "2026-09", label: "September 2026", count: 131 },
          { value: "2026-07", label: "July 2026", count: 6 },
        ]}
        value={month}
        onValueChange={setMonth}
      />
      <FacetFilter
        label="Payment"
        icon={<Icon name="cash" />}
        options={[
          { value: "paid", label: "Paid", count: 1280 },
          { value: "unpaid", label: "Unpaid", count: 9 },
          { value: "refunded", label: "Refunded", count: 4 },
        ]}
        value={payment}
        onValueChange={setPayment}
      />
      <FacetFilter
        label="Vendor"
        icon={<Icon name="vendors" />}
        options={VENDOR_OPTIONS}
        value={vendor}
        onValueChange={setVendor}
      />
      <FacetFilter
        label="Status"
        icon={<Icon name="orders" />}
        options={[
          {
            value: "pending",
            label: "Pending",
            count: counting ? 12 : undefined,
          },
          {
            value: "shipped",
            label: "Shipped",
            count: counting ? 48 : undefined,
          },
          {
            value: "delivered",
            label: "Delivered",
            count: counting ? 1223 : undefined,
          },
        ]}
        value={status}
        onValueChange={setStatus}
        onOpenChange={setCounting}
      />
    </div>
  )
}

type DemoFile = { id: string; name: string; type: string; url: string }

const DEMO_FILES: DemoFile[] = [
  {
    id: "1",
    name: "boutique-tote.jpg",
    type: "JPG image",
    url: "https://picsum.photos/seed/fc-tote/800/800",
  },
  {
    id: "2",
    name: "Autumn winter 2026 campaign",
    type: "YouTube video",
    url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
  },
]

function fileActions(file: DemoFile, canDelete: boolean): RowActionsMenuItem[] {
  const video = file.type === "YouTube video"
  return [
    {
      label: "Open",
      icon: <Icon name="external" />,
      href: file.url,
      target: "_blank",
    },
    {
      label: "Copy URL",
      icon: <Icon name="duplicate" />,
      onSelect: async () => {
        try {
          await navigator.clipboard.writeText(file.url)
          toast.success("Link copied.")
        } catch {
          toast.error("Couldn't copy the link. Your browser blocked it.")
        }
      },
    },
    {
      label: "Download",
      icon: <Icon name="export" />,
      hidden: video,
      onSelect: () => toast(`Downloading ${file.name}.`),
    },
    {
      label: "Delete",
      icon: <Icon name="delete" />,
      destructive: true,
      separatorBefore: true,
      hidden: !canDelete,
      onSelect: () => toast(`Delete ${file.name}?`),
    },
  ]
}

export function RowActionsMenuDemo() {
  const [canDelete, setCanDelete] = React.useState(true)
  const open = (file: DemoFile) => toast(`Opened the details of ${file.name}.`)
  return (
    <div className="flex w-full flex-col gap-4">
      <SwitchField
        title="Can delete media"
        checked={canDelete}
        onCheckedChange={setCanDelete}
      />
      <Card className="w-full">
        <CardContent flush>
          <Table variant="list">
            <TableHeader>
              <TableRow>
                <TableHead>File</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {DEMO_FILES.map((file) => (
                <TableRow
                  key={file.id}
                  tabIndex={0}
                  onClick={() => open(file)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") open(file)
                  }}
                >
                  <TableCell className="font-medium">{file.name}</TableCell>
                  <TableCell>{file.type}</TableCell>
                  <TableCell className="text-end">
                    <RowActionsMenu
                      label={`Actions for ${file.name}`}
                      items={fileActions(file, canDelete)}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {DEMO_FILES.map((file) => (
          <div
            key={file.id}
            className="relative aspect-square overflow-hidden rounded-xl bg-muted"
          >
            <button
              type="button"
              aria-label={`Open details for ${file.name}`}
              onClick={() => open(file)}
              className="absolute inset-0 flex items-end rounded-xl p-3 text-start text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
            >
              <span className="truncate">{file.name}</span>
            </button>
            <div className="absolute end-2 top-2 rounded-md bg-card shadow-1">
              <RowActionsMenu
                label={`Actions for ${file.name}`}
                items={fileActions(file, canDelete)}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const BULK_FILES = Array.from({ length: 10 }, (_, i) => ({
  id: String(i + 1),
  name: `lookbook-aw26-${String(i + 1).padStart(2, "0")}.jpg`,
}))
const BULK_PAGE_SIZE = 6

export function BulkBarDemo() {
  const [page, setPage] = React.useState(1)
  const [selected, setSelected] = React.useState<string[]>(["2", "3"])
  // Kept here, so the search survives the bar standing in for the toolbar.
  const [query, setQuery] = React.useState("")
  const search = React.useRef<HTMLInputElement>(null)
  const pageCount = Math.ceil(BULK_FILES.length / BULK_PAGE_SIZE)
  const onPage = BULK_FILES.slice(
    (page - 1) * BULK_PAGE_SIZE,
    page * BULK_PAGE_SIZE
  )
  const pickedOnPage = onPage.filter((file) => selected.includes(file.id))
  const pageState: BulkBarPageState =
    pickedOnPage.length === 0
      ? "none"
      : pickedOnPage.length === onPage.length
        ? "all"
        : "some"
  const setPageChecked = (checked: boolean) => {
    const ids = onPage.map((file) => file.id)
    const rest = selected.filter((id) => !ids.includes(id))
    setSelected(checked ? [...rest, ...ids] : rest)
  }
  const toggle = (id: string, checked: boolean) =>
    setSelected(
      checked ? [...selected, id] : selected.filter((item) => item !== id)
    )

  return (
    <Card className="w-full gap-0 py-0">
      {selected.length > 0 ? (
        <BulkBar
          selectedCount={selected.length}
          pageState={pageState}
          onPageCheckedChange={setPageChecked}
          onClear={() => setSelected([])}
          returnFocusTo={search}
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toast(`Downloading ${selected.length} files.`)}
              >
                <Icon name="export" data-icon="inline-start" />
                Download
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => toast(`Delete ${selected.length} files?`)}
              >
                <Icon name="delete" data-icon="inline-start" />
                Delete
              </Button>
            </>
          }
        />
      ) : (
        <div className="border-b border-border-subtle px-5 py-3">
          <SearchInput
            ref={search}
            aria-label="Search files"
            placeholder="Search files by name"
            value={query}
            onValueChange={setQuery}
          />
        </div>
      )}
      <ul className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3">
        {onPage.map((file) => (
          <li
            key={file.id}
            className="flex min-w-0 items-center gap-2 rounded-lg border border-border p-3"
          >
            <Checkbox
              id={`bulk-file-${file.id}`}
              checked={selected.includes(file.id)}
              onCheckedChange={(checked) => toggle(file.id, checked === true)}
            />
            <Label htmlFor={`bulk-file-${file.id}`} className="truncate">
              {file.name}
            </Label>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-3 border-t border-border-subtle px-5 py-3 text-muted-foreground">
        <span className="tabular-nums">
          Page {page} of {pageCount}
        </span>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page === pageCount}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </Card>
  )
}

export function StatusBadgeDemo() {
  const statuses = [
    "Published",
    "Delivered",
    "Paid",
    "Pending",
    "On hold",
    "Processing",
    "Shipped",
    "Draft",
    "Unfulfilled",
    "Cancelled",
    "Refunded",
    "Out of stock",
    "Coming soon",
  ]
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {statuses.map((status) => (
          <StatusBadge key={status} status={status} />
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-xs text-muted-foreground">
          API values (on_hold, partially-refunded) with display labels
        </span>
        <div className="flex flex-wrap gap-2">
          {ORDER_STATUSES.map(({ value, label }) => (
            <StatusBadge key={value} status={value} tones={ORDER_TONES}>
              {label}
            </StatusBadge>
          ))}
        </div>
      </div>
    </div>
  )
}

export function IconsDemo() {
  const [query, setQuery] = React.useState("")
  const [set, setSet] = React.useState("default")
  const [p3Only, setP3Only] = React.useState(false)
  const [mirroredOnly, setMirroredOnly] = React.useState(false)
  const q = query.trim().toLowerCase()
  const IconSet = set === "p3" ? P3IconProvider : React.Fragment

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          containerClassName="w-full sm:w-72"
          placeholder="Search icons"
          debounceMs={0}
          onSearch={setQuery}
        />
        <SegmentedControl
          size="sm"
          aria-label="Icon set"
          value={set}
          onValueChange={setSet}
        >
          <SegmentedControlItem value="default">Default</SegmentedControlItem>
          <SegmentedControlItem value="p3">P3</SegmentedControlItem>
        </SegmentedControl>
        <div className="flex items-center gap-2">
          <Switch
            id="icons-p3-only"
            checked={p3Only}
            onCheckedChange={setP3Only}
          />
          <Label htmlFor="icons-p3-only" className="text-xs font-normal">
            Only names P3 changes
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            id="icons-mirrored-only"
            checked={mirroredOnly}
            onCheckedChange={setMirroredOnly}
          />
          <Label htmlFor="icons-mirrored-only" className="text-xs font-normal">
            Only names that mirror in RTL
          </Label>
        </div>
        <span className="text-xs text-muted-foreground">
          Click an icon to copy its usage. Use{" "}
          <code className="rounded bg-muted px-1">{`<Icon name="orders" />`}</code>
          , never a react-icons component directly. For the P3 Figma set, wrap
          the app in{" "}
          <code className="rounded bg-muted px-1">{`<P3IconProvider>`}</code>.
          In right-to-left layouts the directional names mirror themselves;{" "}
          <code className="rounded bg-muted px-1">{`mirror={false}`}</code>{" "}
          keeps one as drawn.
        </span>
      </div>
      <IconSet>
        {Object.entries(ICON_GROUPS).map(([group, icons]) => {
          const names = (Object.keys(icons) as IconName[]).filter(
            (name) =>
              name.toLowerCase().includes(q) &&
              (!p3Only || name in P3_GLYPHS) &&
              (!mirroredOnly || MIRRORED_ICONS.includes(name))
          )
          if (names.length === 0) return null
          return (
            <div key={group} className="flex flex-col gap-2">
              <h3 className="text-[11px] font-bold tracking-[0.06em] text-muted-foreground uppercase">
                {group}
              </h3>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-2">
                {names.map((name) => (
                  <button
                    key={name}
                    type="button"
                    title={`<Icon name="${name}" />`}
                    onClick={() => {
                      void navigator.clipboard?.writeText(
                        `<Icon name="${name}" />`
                      )
                      toast(`Copied <Icon name="${name}" />`)
                    }}
                    className="flex flex-col items-center gap-2 rounded-lg border border-border-subtle px-2 py-3 text-foreground-secondary transition-colors hover:border-primary/40 hover:bg-primary-subtle-2 hover:text-primary-ink focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <Icon name={name} size={20} />
                    <span className="w-full truncate text-center text-[11.5px]">
                      {name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </IconSet>
    </div>
  )
}

const CARD_BRAND_SAMPLES = [
  "visa",
  "mastercard",
  "amex",
  "discover",
  "diners",
  "jcb",
  "unionpay",
  "eftpos_au",
]

export function CardBrandIconDemo() {
  return (
    <div className="flex w-full flex-col gap-5">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-8">
        {CARD_BRAND_SAMPLES.map((brand) => (
          <figure
            key={brand}
            className="flex flex-col items-center gap-2 rounded-lg border border-border-subtle px-2 py-3 text-foreground-secondary"
          >
            <CardBrandIcon brand={brand} size={32} />
            <figcaption className="type-hint text-muted-foreground">
              {brand}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="flex max-w-md items-center gap-3 rounded-xl bg-card p-4 shadow-card">
        <CardBrandIcon brand="Visa" size={32} label="" />
        <div className="min-w-0 flex-1">
          <p className="type-row-title text-foreground">Visa ending in 4242</p>
          <p className="type-hint text-muted-foreground">Expires 12/2027</p>
        </div>
        <Button variant="outline" size="sm">
          Replace
        </Button>
      </div>
    </div>
  )
}

type Brand = {
  id: string
  name: string
  image?: string
  description: string
  status: "Published" | "Draft"
}

const BRANDS: Brand[] = [
  ["Yoga Mat", "Entry-level plan with essential features for small stores"],
  ["Wireless Charging Pad", "185 products"],
  ["Abstract Art", "423 products"],
  ["Personalized Leather", "No products"],
  ["Eco-Friendly Bamboo Toothbrush", "154 products"],
  ["Custom Dog Collar", "No products"],
].map(([name, description], i) => ({
  id: `b${i + 1}`,
  name,
  description,
  image: `https://picsum.photos/seed/fc-brand-${i}/80/80`,
  status: i === 3 ? "Draft" : "Published",
}))

const brandColumns: ColumnDef<Brand, unknown>[] = [
  {
    accessorKey: "name",
    header: "Brand",
    cell: ({ row }) => (
      <MediaCell
        src={row.original.image}
        title={row.original.name}
        className="max-w-60"
      />
    ),
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => (
      <span className="block max-w-72 truncate text-foreground-secondary">
        {row.original.description}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Availability",
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    id: "actions",
    meta: { align: "end" },
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label={`Actions for ${row.original.name}`}
      >
        <EllipsisIcon />
      </Button>
    ),
  },
]

export function DataTableReorderDemo() {
  const [brands, setBrands] = React.useState(BRANDS)
  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <p className="text-xs text-muted-foreground">
        Drag a row by its handle, or focus a handle and use Space, the arrow
        keys, then Space to drop.
      </p>
      <DataTable
        title="Brand List"
        columns={brandColumns}
        data={brands}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        enableRowSelection
        onReorder={(next, { from, to }) => {
          setBrands(next)
          toast(
            `Moved “${next[to].name}” from position ${from + 1} to ${to + 1}`
          )
        }}
        toolbar={
          <>
            <SearchInput
              containerClassName="min-w-0 flex-1 sm:w-72 sm:flex-none"
              placeholder="Search brands"
            />
            <TableFilters
              fields={productFilters.slice(0, 1)}
              value={{}}
              onValueChange={() => {}}
            />
          </>
        }
        pagination={{
          page: 1,
          pageSize: 10,
          total: brands.length,
          onPageChange: () => {},
        }}
      />
    </div>
  )
}

const FILE_LABELS = {
  showing: (from: number, to: number, total: number) =>
    `${from}–${to} of ${total} files`,
  total: (total: number) => `${total} ${total === 1 ? "file" : "files"}`,
  previous: "Previous page",
  next: "Next page",
}

export function DataTablePagerDemo() {
  const pageSize = 4
  const [onePage, setOnePage] = React.useState(false)
  const [page, setPage] = React.useState(1)
  const total = onePage ? 3 : 42

  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <label className="flex items-center gap-2 text-xs text-muted-foreground">
        <Switch
          checked={onePage}
          onCheckedChange={(checked) => {
            setOnePage(checked)
            setPage(1)
          }}
        />{" "}
        One page
      </label>
      <Card className="gap-0 overflow-hidden py-0">
        <ul className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">
          {Array.from({ length: total })
            .slice((page - 1) * pageSize, page * pageSize)
            .map((_, index) => {
              const number = (page - 1) * pageSize + index + 1
              return (
                <li
                  key={number}
                  className="truncate rounded-lg bg-muted px-3 py-8 text-center text-xs text-muted-foreground"
                >
                  file-{number}.jpg
                </li>
              )
            })}
        </ul>
        <DataTablePagination
          page={page}
          pageSize={pageSize}
          total={total}
          onPageChange={setPage}
          showPageNumbers
          hideSinglePageControls
          iconArrows
          labels={FILE_LABELS}
        />
      </Card>
    </div>
  )
}

const CART_EVENTS = [
  {
    id: "started",
    title: "Cart started",
    time: "Oct 9, 4:20 PM",
    at: "2026-10-09T16:20",
  },
  {
    id: "abandoned",
    title: "Abandoned",
    time: "Oct 10, 4:20 PM",
    at: "2026-10-10T16:20",
    description: "2 items, $128.00",
  },
  {
    id: "sent",
    title: "Reminder sent",
    time: "Oct 11, 9:00 AM",
    at: "2026-10-11T09:00",
    description: "keira@example.com",
    tone: "primary",
  },
  {
    id: "recovered",
    title: "Recovered with order #48215",
    time: "Oct 11, 2:41 PM",
    at: "2026-10-11T14:41",
    description: "Ordered through the recovery link",
    tone: "success",
  },
] as const

const ORDER_ACTIVITY: {
  id: string
  icon: IconName
  title: string
  time: string
  at: string
  description?: string
  tone?: "primary" | "success" | "warning"
}[] = [
  {
    id: "placed",
    icon: "orders",
    title: "Order placed",
    time: "Oct 14, 10:02 AM",
    at: "2026-10-14T10:02",
  },
  {
    id: "paid",
    icon: "payments",
    title: "Payment captured",
    time: "Oct 14, 10:02 AM",
    at: "2026-10-14T10:02",
    description: "$244.00 by Visa ending 4242",
    tone: "success",
  },
  {
    id: "shipped",
    icon: "shipping",
    title: "Shipped",
    time: "Oct 15, 3:18 PM",
    at: "2026-10-15T15:18",
    description: "DHL Express, 1Z999AA10123456784",
    tone: "primary",
  },
]

export function TimelineDemo() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Cart timeline</CardTitle>
          <CardDescription>
            Dots by tone, and a step still to come.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Timeline>
            {CART_EVENTS.map((event) => (
              <TimelineItem
                key={event.id}
                tone={"tone" in event ? event.tone : "default"}
              >
                <TimelineHeader>
                  <TimelineTitle>{event.title}</TimelineTitle>
                  <TimelineTime dateTime={event.at}>{event.time}</TimelineTime>
                </TimelineHeader>
                {"description" in event && (
                  <TimelineDescription>{event.description}</TimelineDescription>
                )}
              </TimelineItem>
            ))}
            <TimelineItem upcoming>
              <TimelineTitle>Second reminder due</TimelineTitle>
              <TimelineDescription>
                In the daily run at 9:00 AM UTC
              </TimelineDescription>
            </TimelineItem>
          </Timeline>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Order activity</CardTitle>
          <CardDescription>
            Icons in place of dots, and a step still to come.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Timeline>
            {ORDER_ACTIVITY.map((event) => (
              <TimelineItem
                key={event.id}
                tone={event.tone}
                icon={<Icon name={event.icon} />}
              >
                <TimelineHeader>
                  <TimelineTitle>{event.title}</TimelineTitle>
                  <TimelineTime dateTime={event.at}>{event.time}</TimelineTime>
                </TimelineHeader>
                {event.description && (
                  <TimelineDescription>{event.description}</TimelineDescription>
                )}
              </TimelineItem>
            ))}
            <TimelineItem upcoming icon={<Icon name="delivery" />}>
              <TimelineTitle>Delivery expected</TimelineTitle>
              <TimelineDescription>Thursday, Oct 17</TimelineDescription>
            </TimelineItem>
          </Timeline>
        </CardContent>
      </Card>
      <TimelineReleaseHistory />
    </div>
  )
}

const ORDER_LOG: ActivityFeedEntry[] = [
  {
    id: "note-1",
    title: "Note from Dana",
    time: "Oct 15, 4:02 PM",
    dateTime: "2026-10-15T16:02",
    description: "Customer asked us to leave the parcel with the concierge.",
    note: true,
  },
  {
    id: "shipped",
    icon: <Icon name="shipping" />,
    title: "Shipped",
    time: "Oct 15, 3:18 PM",
    dateTime: "2026-10-15T15:18",
    description: "DHL Express, 1Z999AA10123456784",
    tone: "primary",
  },
  {
    id: "paid",
    icon: <Icon name="payments" />,
    title: "Payment captured",
    time: "Oct 14, 10:02 AM",
    dateTime: "2026-10-14T10:02",
    description: "$244.00 by Visa ending 4242",
    tone: "success",
  },
  {
    id: "placed",
    icon: <Icon name="orders" />,
    title: "Order placed",
    time: "Oct 14, 10:02 AM",
    dateTime: "2026-10-14T10:02",
  },
]

export function ActivityFeedDemo() {
  const [entries, setEntries] = React.useState(ORDER_LOG)
  return (
    <ActivityFeed
      className="max-w-xl"
      description="Newest first. Notes are for your team only."
      entries={entries}
      onAddNote={async (text) => {
        await new Promise((resolve) => setTimeout(resolve, 600))
        setEntries((current) => [
          {
            id: `note-${current.length + 1}`,
            title: "Note from you",
            time: "Just now",
            description: text,
            note: true,
          },
          ...current,
        ])
      }}
    />
  )
}

const PERIOD_PRESETS = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "quarter", label: "This quarter" },
  { value: "six-months", label: "Last six months" },
  { value: "year", label: "This year" },
]

export function PeriodMenuDemo() {
  const [period, setPeriod] = React.useState("month")
  const [range, setRange] = React.useState<PeriodRange>()
  const [placed, setPlaced] = React.useState("all")
  return (
    <div className="flex flex-wrap gap-2">
      <PeriodMenu
        label="Date"
        align="start"
        presets={PERIOD_PRESETS}
        allLabel="All time"
        value={period}
        onValueChange={setPeriod}
        range={range}
        onRangeChange={(next) => {
          setRange(next)
          setPeriod("custom")
        }}
        maxDate={new Date()}
      />
      <PeriodMenu
        label="Placed"
        align="start"
        presets={[
          { value: "7d", label: "Last 7 days" },
          { value: "30d", label: "Last 30 days" },
        ]}
        allLabel="All time"
        value={placed}
        onValueChange={setPlaced}
      />
    </div>
  )
}
