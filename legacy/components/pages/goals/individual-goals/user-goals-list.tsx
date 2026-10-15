'use client'
import { updateBudget } from "@/actions/budget";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Status } from "@/prisma/generated/prisma/client";
import { ChevronDown, ChevronUp, Edit, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { FaBackward } from "react-icons/fa6";

type Goal = {
  totalBudget: number
  status: Status | string
  name?: string;
  id: string
  limit: number
  title: string
  category: string
  progress: number
  startDate: string
  targetDate: string
}


export function UserGoalsList({ userId, goals }: { userId: string; goals: Goal[] }) {
  const [expandedGoal, setExpandedGoal] = useState<Goal | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [goalState, setGoals] = useState(goals);
  const [isPending, startTransition] = useTransition();

  const toggleGoal = (goals: string) => {
    setExpandedGoal((prev: any) => (prev?.id === goals ? null : goalState.find((goal) => goal.id === goals) || null));
  };

  const openEditModal = (goal: Goal) => {
    setSelectedGoal(goal);
    setIsEditing(true);
  };

  const closeEditModal = () => {
    setSelectedGoal(null);
    setIsEditing(false);
  };

  const handleUpdate = async (updates: Partial<Goal>) => {
    if (!selectedGoal) return;

    startTransition(async () => {

      const payload: { [key: string]: any } = { id: selectedGoal.id };
  
      if (updates.progress !== undefined) {
        payload.progress = updates.progress;
      }
      if (updates.category !== undefined) {
        payload.category = updates.category;
      }
      // If you have date fields, convert them properly:
      if (updates.startDate) {
        payload.startDate = new Date(updates.startDate);
      }
      if (updates.targetDate) {
        payload.endDate = new Date(updates.targetDate);
      }
  

      const result = await updateBudget(payload)
      if (result.success) {
        const updatedGoals = goalState.map((goal) =>
          goal.id === selectedGoal.id ? { ...goal, ...updates } : goal
        );
        setGoals(updatedGoals);
        closeEditModal();
      } else {
        alert("Failed to update goal.");
      }
    });
  };

  return (
    <div className="space-y-4 px-4 mb-8 ">
      {goalState.map((goal) => (
        <Card key={goal.id}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{goal.title}</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => toggleGoal(goal.id)}>
              {expandedGoal?.id === goal.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-muted-foreground">{goal.category}</span>
              <span className="text-sm font-medium">{goal.status}</span>
            </div>
            <Progress defaultValue={goal.progress} value={goal.progress} className="mb-2" />
            <div className="flex justify-between items-center text-sm">
              <span>{goal.progress}% complete</span>
              <span>
                {goal.startDate.toLocaleString()} / {goal.targetDate.toLocaleString()}
              </span>
            </div>
            {expandedGoal?.id === goal.id && (
              <div className="mt-4 space-y-2">
                <Button variant="outline" size="sm" className="w-full" onClick={() => openEditModal(goal)}>
                  <Edit className="mr-2 h-4 w-4" /> Edit Goal
                </Button>
                <Button variant="secondary" size="sm" className="w-full" asChild>
                  <Link href={`/goals`}>
                  <FaBackward className="mr-2 h-4 w-4" /> Go Back
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}

      {isEditing && selectedGoal && (
        <Dialog open={isEditing} onOpenChange={setIsEditing}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Goal</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                name="category"
                defaultValue={selectedGoal.category}
                onChange={(e) => setSelectedGoal({ ...selectedGoal, category: e.target.value })}
                placeholder="Category"
              />
              <Input
                type="number"
                name="progress"
                defaultValue={selectedGoal.progress}
                disabled
                onChange={(e) => setSelectedGoal({ ...selectedGoal, progress: parseInt(e.target.value) })}
                placeholder="Progress"
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={closeEditModal}>
                Cancel
              </Button>
              <Button disabled={isPending} onClick={() => handleUpdate({ progress: selectedGoal.progress, category: selectedGoal.category })}>
                Update
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
