"use client"

import { useEffect, useState } from "react"
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, ChevronDown, MoreHorizontal, ShoppingCart, Car, Film, Zap, MoreVertical, Plane, HeartPulse, Bike, Wallet2Icon, PieChart, Wallet } from 'lucide-react'

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { fetchRecentExpenses } from "@/actions/expenses"
import FormError from "@/components/shared/form-erorr"
import { BeatLoader } from "react-spinners"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { FaBowlFood } from "react-icons/fa6"
import SkeletonWrapper from "@/components/shared/skeleton-wrapper"
import { Skeleton } from "@/components/ui/skeleton"


export type Expense = {
  id: string
  category: "Food" | "Transport" | "Entertainment" | "Utilities" | "Other"
  amount: number
  date: string
  description: string
}

export const columns: ColumnDef<Expense>[] = [
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ row }) => {
      const category = row.getValue("category") as string
      const icon = getCategoryIcon(category)
      return (
        <div className="flex items-center">
          {icon}
          <span className="ml-2">{category}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "amount",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Amount
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("amount"))
      const formatted = new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
      }).format(amount)
      return <div className="text-right font-medium">{formatted}</div>
    },
  },
  {
    accessorKey: "date",
    header: "Date",
    cell: ({ row }) => {
      return <div className="font-medium">{row.getValue("date")}</div>
    },
  },
  {
    accessorKey: "description",
    header: "Description",
  },

  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      const expense = row.original

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(expense.id)}
            >
              Copy expense ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem><Link href={`/expenses/${expense.id}`}>View details</Link></DropdownMenuItem>
            <DropdownMenuItem><Link  href={`/expenses/${expense.id}`}>Edit</Link></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]

function getCategoryIcon(category: string) {
  const normalizedCategory = category.toLowerCase();
  switch (normalizedCategory) {
    case "purchase":
      return <ShoppingCart className="h-4 w-4" />;
    case "grocery":
      return <ShoppingCart className="h-4 w-4" />;
    case "travel":
      return <Plane className="h-4 w-4" />;
    case "transport":
      return <Car className="h-4 w-4" />;
    case "entertainment":
      return <Film className="h-4 w-4" />;
    case "healthcare":
      return <HeartPulse className="h-4 w-4" />;
    case 'logistics' : 
    return <Bike className="h-4 w-4"/>;
    case "utilities":
      return <Zap className="h-4 w-4" />;
    case "cash disbursement":
      return <Wallet className="h-4 w-4" />;
    case "feeding":
      return <PieChart className="h-4 w-4" />;
    default:
      return <MoreVertical className="h-4 w-4" />;
  }
}


export function ExpenseList({ className, userId }: {userId: string; className?: string}) {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})
  const router = useRouter();

  useEffect(() => {
    async function loadExpenses() {
      try {
        const data = await fetchRecentExpenses(userId);

        const validateData: Expense[] = data.map((item) => ({
          id: item.id,
          category: item.category as Expense["category"],
          amount: item.amount,
          date: item.date.toISOString().split('T')[0],
          description: item.description,
        }));

        setExpenses(validateData)
      } catch (error) {
        setError("failed to fetch expenses.")
      } finally{
        setLoading(false)
      }
    }
    loadExpenses()
  }, [userId])

  const table = useReactTable({
    data: expenses,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  })

if(error) return <FormError className="w-full" message={error}/>

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <CardTitle>Recent Expenses</CardTitle>
        <CardDescription>A list of your recent expenses.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex items-center gap-4">
          <Input
            placeholder="Search expenses by category..."
            value={(table.getColumn("category")?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table.getColumn("category")?.setFilterValue(event.target.value)
            }
            className="max-w-sm"
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="ml-auto">
                Columns <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {table
                .getAllColumns()
                .filter((column) => column.getCanHide())
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  )
                })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ?  (
                table.getRowModel().rows.map((row) => (
                  
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    className="cursor-pointer transition"
                    // onClick={() => router.push(`/expenses/${table}`)}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                      <Skeleton className="h-10 w-full"/>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-end space-x-2 py-4">
          <div className="flex-1 text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length} of{" "}
            {table.getFilteredRowModel().rows.length} row(s) selected.
          </div>
          <div className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </Button>
          </div>
        </div>
        <Button type="button" asChild className="w-full">
          <Link href='/expenses'>Add Expense</Link>
        </Button>
      </CardContent>
    </Card>
  )
}

