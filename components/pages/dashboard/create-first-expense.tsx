import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useRouter } from 'next/navigation';
import React from 'react'


interface CreateFirstExpenseModalProps {
    isOpen: boolean;
    onClose: () => void;
    budget: {id: string; title: string};
}

export default function CreateFirstExpense({
    isOpen,
    onClose,
    budget,
}: CreateFirstExpenseModalProps) {
    const router = useRouter();

    const handleYes = () => {
        router.push(`/expenses?budgetId=${budget.id}&category=${encodeURIComponent(budget.title)}`);
        onClose();
    }



  return (
        <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Your First Expense</DialogTitle>
          <DialogDescription>
            {`You’ve just created your first budget (${budget.title})! Would you like to add an expense to it now?`}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            No
          </Button>
          <Button onClick={handleYes}>Yes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
