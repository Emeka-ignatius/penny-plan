// 'use client'
// import { useState } from "react";
// import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
// import { Button } from "@/components/ui/button";
// import { AddExpenseForm } from "../../expenses/add-expenses-form";


// export default function AddExpenseModal({userId, budgetId, category}:{category: string, userId: string; budgetId: string }) {
//     const [isModalOpen, setIsModalOpen] = useState(false);

//   return (
//     <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
//     <DialogTrigger asChild>
//       <Button className="mt-4">Create an Expense on this Budget</Button>
//     </DialogTrigger>
//     <DialogContent>
//       <DialogHeader>
//         <DialogTitle>Create Expense for {category}</DialogTitle>
//       </DialogHeader>
//       <AddExpenseForm
//         userId={userId}
//         preSelectedCategory={category}
//         budgetId={budgetId}
//         onClose={() => setIsModalOpen(false)}
//       />
//     </DialogContent>
//   </Dialog>
//   )
// }
