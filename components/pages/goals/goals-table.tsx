"use client"

import { useEffect, useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { fetchGoalsTableData, updateBudget } from "@/actions/budget"
import { toast } from "sonner"
import { revalidate } from "@/data/password-reset"
import { revalidatePath } from "next/cache"
import { $Enums } from "@prisma/client"

type Goal = {
  id: string
  user: string
  title: string
  category: string
  progress: number
  startDate: string
  targetDate: string
  status: $Enums.Status
}


export function GoalsTable({goals}: {goals: Goal[]}) {
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5
  const totalPages = Math.ceil(goals.length / itemsPerPage)

  const [viewModal, setViewModal] = useState<boolean>(false);
  const [editModal, setEditModal] = useState<boolean>(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);

  const paginatedGoals = goals.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

 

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

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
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
          {goals.map((goal) => (
            <TableRow key={goal.id}>
              <TableCell>{goal.user}</TableCell>
              <TableCell>{goal.title}</TableCell>
              <TableCell>{goal.category}</TableCell>
              <TableCell>
                <div className="flex items-center space-x-2">
                  <Progress value={goal.progress} className="w-[60px]" />
                  <span>{goal.progress}%</span>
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
      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentPage(1)}
          disabled={currentPage === 1}
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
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
          onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCurrentPage(totalPages)}
          disabled={currentPage === totalPages}
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
      {viewModal && selectedGoal && (
        <Dialog open={viewModal} onOpenChange={closeModals} >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>View Goal</DialogTitle>
            </DialogHeader>
            <p>User: {selectedGoal.user}</p>
            <p>Title: {selectedGoal.title}</p>
            <p>Category: {selectedGoal.category}</p>
            <p>Progress: {selectedGoal.progress}%</p>
            <p>Start Date: {selectedGoal.startDate}</p>
            <p>Target Date: {selectedGoal.targetDate}</p>
            <p>Status: {selectedGoal.status}</p>
          </DialogContent>
        </Dialog>
      )}
       {editModal && selectedGoal && (
        <Dialog open={editModal} onOpenChange={closeModals}>
          <DialogContent>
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
              const result = await updateBudget(selectedGoal.id, updates);

              if (result.success){
                toast('Budget Updated Successfully!');
                closeModals();
                revalidatePath('/goals');
              }else {
                toast('Failed to update budget' + result.message);
              }
            }}>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" defaultValue={selectedGoal.title} />
                </div>
                <div>
                  <Label htmlFor="amount">Total Amount</Label>
                  <Input id="totalAmount" type="number" name="totalAmount" defaultValue={0} placeholder="Enter total amount" />
                </div>
                <div>
                  <Label htmlFor="limit">Limit</Label>
                  <Input id="limit" name="limit" type="number" defaultValue={0} placeholder="Enter limit" />
                </div>
              </div>
              <Button type="submit" className="mt-4">
                Save Changes
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

