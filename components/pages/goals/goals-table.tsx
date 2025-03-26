"use client"

import { updateBudget } from "@/actions/budget"
import SkeletonWrapper from "@/components/shared/skeleton-wrapper"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { Budget, Status } from "@prisma/client"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, LoaderCircle } from 'lucide-react'
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"

type Goal = {
  status: Status
  id: string
  totalBudget: number
  limit: number
  title: string
  category: string
  progress: number
  startDate: string
  targetDate: string
}


export function GoalsTable({goals, className}: {goals: Goal[]; className?:string}) {
  const [viewModal, setViewModal] = useState<boolean>(false);
  const [editModal, setEditModal] = useState<boolean>(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [isPending, startTransition] = useTransition();
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5
  const totalPages = Math.ceil(goals.length / itemsPerPage)


  const router = useRouter();

  const paginatedGoals = goals.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )
  
  const handlePrevious = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };
  
  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };
  
  const openViewModal = (goal: Goal) => {
    setSelectedGoal(goal);
    setViewModal(true);
  };
  
  const openEditModal = (goal: Goal) => {
    setSelectedGoal(goal);
    setEditModal(true);
  };
  
  
  const closeModals = () => {
    setViewModal(false);
    setEditModal(false);
    setSelectedGoal(null);
  };
  
  const handleUpdate = (updates: Partial<Budget>) => {
    startTransition(async () => {
      const result = await updateBudget({id: selectedGoal?.id , ...updates});
      if (result.success) {
        toast.success("Budget Updated Successfully!");
        closeModals();
        router.refresh();
        setEditModal(false)
      } else {
        toast.error("Failed to update budget: " + result.message);
      }
    });
  };

  
  return (
    <>
      <Card className={cn("max-w-full overflow-x-auto rounded-xl", className)}>
      <Table className="overflow-x-auto">
        <TableHeader>
          <TableRow>
            <TableHead>Goal Title</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Progress</TableHead>
            <TableHead>Start Date</TableHead>
            <TableHead>Target Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
    
          {paginatedGoals.map((goal) => (
            <TableRow key={goal.id}>
              <TableCell className="truncate max-w-[150px]">{goal.title}</TableCell>
              <TableCell className="truncate">{goal.category}</TableCell>
              <TableCell>
                <div className="flex items-center space-x-2">
                  <Progress value={goal.progress} className="w-full  md:w-[60px]" />
                  <span className=" truncate">{goal.progress}</span>
                </div>
              </TableCell>
              <TableCell>{goal.startDate}</TableCell>
              <TableCell>{goal.targetDate}</TableCell>
              <TableCell>{goal.status}</TableCell>
              <TableCell>
                <Button variant="outline"
                  size="sm"
                  className="mr-2"
                  onClick={() => openViewModal(goal)}
                  >
                  View
                </Button>
                <Button variant="outline"
                  size="sm"
                  onClick={() => openEditModal(goal)}
                >
                  Edit
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </Card>
      <div className="flex items-center justify-center md:justify-end space-x-2 py-4 max-w-full">
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrevious}
          disabled={currentPage === 1}
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handlePrevious}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm">
          Page {currentPage} of {totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={handleNext}
          disabled={currentPage === totalPages || totalPages === 0}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleNext}
          disabled={currentPage === totalPages || totalPages === 0}
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
      {viewModal && selectedGoal && (
        <Dialog open={viewModal} onOpenChange={closeModals} >
          <DialogContent className="w-full">
            <DialogHeader>
              <DialogTitle>View Goal</DialogTitle>
            </DialogHeader>
            <p className="max-w-full truncate">Total Budget: {selectedGoal.totalBudget}</p>
            <p className="max-w-full truncate">Total Spending Limit: {selectedGoal.limit}</p>
            <p className="max-w-full truncate">Title: {selectedGoal.title}</p>
            <p className="max-w-full truncate">Category: {selectedGoal.category}</p>
            <p className="max-w-full truncate">Progress: {selectedGoal.progress}%</p>
            <p className="max-w-full truncate">Start Date: {selectedGoal.startDate}</p>
            <p className="max-w-full truncate">Target Date: {selectedGoal.targetDate}</p>
            <p className="max-w-full truncate">Status: {selectedGoal.status}</p>
          </DialogContent>
        </Dialog>
      )}
       {editModal && selectedGoal && (
        <Dialog open={editModal} onOpenChange={closeModals}>
          <DialogContent className="w-full">
            <DialogHeader>
              <DialogTitle>Edit Goal</DialogTitle>
            </DialogHeader>
            <form onSubmit={async (e)  =>{
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement );
              const updates = {
                name: formData.get('name') as string,
                limit: formData.get('limit') ? Number(formData.get('limit')) : undefined,
                totalAmount: formData.get('totalAmount') ? Number(formData.get('totalAmount')) : undefined,
              };
              handleUpdate(updates)
            }}>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" name="name" defaultValue={selectedGoal.title} disabled={!editModal} />
                </div>
                <div>
                  <Label htmlFor="amount">Total Amount</Label>
                  <Input id="totalAmount" type="number" name="totalAmount" disabled={!editModal} defaultValue={selectedGoal.totalBudget} placeholder="Enter total amount" />
                </div>
                <div>
                  <Label htmlFor="limit">Limit</Label>
                  <Input id="limit" name="limit" type="number" disabled={!editModal} defaultValue={selectedGoal.limit} placeholder="Enter limit" />
                </div>
              </div>
              {editModal ? (
              <Button type="submit" className="mt-4 max-w-full" >
                {isPending? <LoaderCircle className="animate-spin h-4 w-4" /> : "Save Changes"}
              </Button>
              ): (
                <Button variant='secondary' onClick={() => setEditModal(true)} >Edit</Button>

              )}
            </form>
          </DialogContent>
        </Dialog>
      )}
      </>
  )
}

