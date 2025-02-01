"use client";

import { deletedExpense, updateExpense } from "@/actions/expenses";
import SkeletonWrapper from "@/components/shared/skeleton-wrapper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Expense } from "@prisma/client";
import { Edit2, LoaderCircle, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useState, useTransition } from "react";
import { FaBackward } from "react-icons/fa6";
import { toast } from "sonner";

export function ExpenseDetailsForm({ userId, expense }: {userId: string; expense: Expense }) {

  const [isEditing, setIsEditing] = useState(false);
  const [newExpense, setNewExpense] = useState<Expense>(expense)
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleUpdate = (updatedFields: Partial<Expense>) => {
    startTransition(async () => {
      const result = await updateExpense({ id: newExpense.id, ...updatedFields });
      if (result.success) {
        toast.success(`${expense.title} Expense Successfully updated`)
        router.refresh()
        setIsEditing(false);
      } else {
        toast.error(`Unable to update!`)
        console.error(result.error);
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const result = await deletedExpense(newExpense.id);
      if (result.success) {
      router.push("/expenses");
      } else {
        console.error(result.error);
      }
    });
  };

  return (
    <div className="space-y-4">
      <Input
      defaultValue={expense.title}
        disabled={!isEditing}
        onChange={(e) => setNewExpense({ ...expense, title: e.target.value })}
      />
      <Input
        type="number"
        defaultValue={expense.amount}
        disabled={!isEditing}
        onChange={(e) => setNewExpense({ ...expense, amount: Number(e.target.value) })}
      />
      <Textarea
        defaultValue={expense.description}
        disabled={!isEditing}
        onChange={(e) => setNewExpense({ ...expense, description: e.target.value })}
      />
      <Input value={expense.category} disabled />
      <div className="flex space-x-2">
        {isEditing ? (
          <>
          <Button disabled={isPending} onClick={() => handleUpdate(newExpense)}>{isPending? <LoaderCircle className="animate-spin h-4 w-4" /> : "Save Changes"}</Button>
          </>
        ) : (
          <Button onClick={() => setIsEditing(true)}><Edit2/>Edit</Button>
        )}
        <Button variant="destructive" onClick={handleDelete}>
        <Trash2/> Delete
        </Button>
        <Button variant="secondary" asChild>
          <Link href={`/expenses`}>
           <FaBackward/> Go Back
           </Link>
        </Button>
      </div>
    </div>
  );
}
