'use client'
import { suggestBudgetNames, suggestBudgetTitles, suggestLimitAmount, suggestTotalAmount } from '@/actions/ai-budget-suggestions';
import { createBudget } from '@/actions/budget';
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner';
import Confetti from "react-confetti";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import CreateFirstExpense from './create-first-expense';

export default function BudgetCreationModal( {userId, isNewUser}: {userId: string, isNewUser: boolean}) {
    const [isOpen, setIsOpen] = useState(true)
    const [step , setStep] = useState(0)
    const [budgetTitle, setBudgetTitle] = useState("")
    const [budgetName, setBudgetName] = useState("");
    const [customTitle, setCustomTitle] = useState("");
    const [totalAmount, setTotalAmount] = useState <number | null>(null)
    const [limitAmount, setLimitAmount] = useState<number | null>(null)
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [suggestedTitles, setSuggestedTitles] = useState<string[]>([]);
    const [suggestedNames, setSuggestedNames] = useState<string[]>([]);
    const [suggestedTotalAmounts, setSuggestedTotalAmounts] = useState<number[]>([]);
    const [suggestedLimitAmounts, setSuggestedLimitAmounts] = useState<number[]>([]);
    const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);
    const [showExpensePrompt, setShowExpensePrompt] = useState(false); // State for the new modal
  const [newBudget, setNewBudget] = useState<{ id: string; title: string } | null>(null);
    const router = useRouter();


    // Fetch suggested titles on mount
    useEffect(() => {
        if(step === 1 ){
            setIsLoadingSuggestions(true);
            suggestBudgetTitles().then((result) => {
            if (result.success) {
                setSuggestedTitles(result.suggestions);
            }
            setIsLoadingSuggestions(false);
            });
        }
    }, [step]);


    // Fetch suggested names when title is selected
    useEffect(() => {
    if (step === 2 && budgetTitle) {
      setIsLoadingSuggestions(true);
      suggestBudgetNames(budgetTitle).then((result) => {
        if (result.success) {
          setSuggestedNames(result.suggestions);
        }
        setIsLoadingSuggestions(false);
      });
    }
  }, [step, budgetTitle]);


 // Fetch suggested total amounts when name is set
   useEffect(() => {
    if (step === 3 && budgetTitle) {
      setIsLoadingSuggestions(true);
      suggestTotalAmount(budgetTitle).then((result) => {
        if (result.success) {
          setSuggestedTotalAmounts(result.suggestions);
        }
        setIsLoadingSuggestions(false);
      });
    }
  }, [step, budgetTitle]);


// Fetch suggested limit amounts when total amount is set
     useEffect(() => {
        if (step === 4 && totalAmount !== null) {
          setIsLoadingSuggestions(true);
          suggestLimitAmount(totalAmount, budgetTitle).then((result) => {
            if (result.success) {
              setSuggestedLimitAmounts(result.suggestions);
            }
            setIsLoadingSuggestions(false);
          });
        }
      }, [step, totalAmount, budgetTitle]);

      useEffect(() => {
        if (step === 5) {
          const today = new Date().toISOString().split("T")[0];
          const end = new Date();
          end.setDate(end.getDate() + 30);
          setStartDate(today);
          setEndDate(end.toISOString().split("T")[0]);
        }
      }, [step]);
      
    const handleNext = () => {
    if (step === 1 ) {
        if (budgetTitle === "custom" && !customTitle) {
            toast.error("Please select or enter a budget title.");
            return;
        }
      if (!budgetTitle && !customTitle){
          toast.error("Please select or enter a budget title.");
          return;
      }
    }
    if (step === 2 && !budgetName) {
      toast.error("Please enter a budget name.");
      return;
    }
    if (step === 3 && (totalAmount === null || totalAmount <= 0)) {
      toast.error("Please enter a valid total amount.");
      return;
    }
    if (step === 4 && (limitAmount === null || limitAmount <= 0 || limitAmount > (totalAmount || 0))) {
      toast.error("Please enter a valid limit amount (less than or equal to the total amount).");
      return;
    }
    if (step === 5 && (!startDate || !endDate)) {
      toast.error("Please select start and end dates.");
      return;
    }
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };


    const handleCreateBudget = async () => {
    const budgetData = {
      id: crypto.randomUUID(),
      userId,
      title: budgetTitle,
      name: budgetName,
      totalAmount: totalAmount!,
      limit: limitAmount!,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(endDate).toISOString(),
    };

    const result = await createBudget(budgetData);
    if (result.success) {
      setShowConfetti(true);
      toast.success("Budget created successfully! 🎉");
      setNewBudget({id: budgetData.id, title: budgetTitle })
      setTimeout(() => {
        setIsOpen(false);
        if(isNewUser){
          setShowExpensePrompt(true)
        } else {
          router.refresh();
        }
      }, 3000);
    } else {
      toast.error("Failed to create budget.");
    }
  };

  return (
    <>
    {showConfetti && <Confetti />}
       <Dialog open={isOpen} onOpenChange={setIsOpen}>
         <DialogContent className="sm:max-w-[425px]">
           <DialogHeader>
             <DialogTitle className='text-center'>
               {step === 0 && "Welcome to PennyPlan!"}
               {step === 1 && "Choose a Budget Title"}
               {step === 2 && "Name Your Budget"}
               {step === 3 && "Set Your Total Amount"}
               {step === 4 && "Set Your Limit Amount"}
               {step === 5 && "Set Budget Duration"}
               {step === 6 && "Confirm Your Budget"}
             </DialogTitle>
           </DialogHeader>

           {/* Step 0: Welcome Message */}
           {step === 0 && (
             <div className="py-4 text-center">
               <p className="text-muted-foreground">
                 Let’s get started by creating your first budget. Would you like to proceed?
               </p>
             </div>
           )}

           {/* Step 1: Budget Title */}
           {step === 1 && (
            <div className="py-4">
              <Label htmlFor="budget-title">Budget Title (Category)</Label>
              <Input
                id="budget-title"
                className="mt-2"
                placeholder="Enter a title or select a suggestion"
                value={budgetTitle}
                onChange={(e) => setBudgetTitle(e.target.value)}
              />
              {isLoadingSuggestions ? (
                <div className="flex gap-2 mt-2">
                  <Skeleton className="h-8 w-16 rounded-full" />
                  <Skeleton className="h-8 w-16 rounded-full" />
                </div>
              ) : suggestedTitles.length > 0 ? (
                <div className="mt-2">
                  <p className="text-sm text-muted-foreground mb-1">Suggested Titles:</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedTitles.map((title, index) => (
                      <button
                        key={index}
                        type="button"
                        className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-medium hover:bg-blue-200 transition-colors"
                        onClick={() => setBudgetTitle(title)}
                      >
                        {title}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground mt-2">No suggested titles available.</p>
              )}
            </div>
          )}

           {/* Step 2: Budget Name */}
           {step === 2 && (
            <div className="py-4">
              <Label htmlFor="budget-name">Budget Name</Label>
              <Input
                id="budget-name"
                className="mt-2"
                placeholder="Enter budget name"
                value={budgetName}
                onChange={(e) => setBudgetName(e.target.value)}
              />
              {isLoadingSuggestions ? (
                <div className="flex gap-2 mt-2">
                  <Skeleton className="h-8 w-16 rounded-full" />
                  <Skeleton className="h-8 w-16 rounded-full" />
                </div>
              ) : suggestedNames.length > 0 ? (
                <div className="mt-2">
                  <p className="text-sm text-muted-foreground mb-1">Suggested Names:</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedNames.map((name, index) => (
                      <button
                        key={index}
                        type="button"
                        className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-medium hover:bg-blue-200 transition-colors"
                        onClick={() => setBudgetName(name)}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground mt-2">No suggested names available.</p>
              )}
            </div>
          )}

           {/* Step 3: Total Amount */}
           {step === 3 && (
            <div className="py-4">
              <Label htmlFor="total-amount">Total Amount</Label>
              <Input
                id="total-amount"
                type="number"
                className="mt-2"
                placeholder="Enter total amount"
                value={totalAmount || ""}
                onChange={(e) => setTotalAmount(parseFloat(e.target.value))}
              />
              {isLoadingSuggestions ? (
                <div className="flex gap-2 mt-2">
                  <Skeleton className="h-8 w-16 rounded-full" />
                  <Skeleton className="h-8 w-16 rounded-full" />
                </div>
              ) : suggestedTotalAmounts.length > 0 ? (
                <div className="mt-2">
                  <p className="text-sm text-mute   d-foreground mb-1">Suggested Amounts:</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedTotalAmounts.map((amount, index) => (
                      <button
                        key={index}
                        type="button"
                        className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-medium hover:bg-blue-200 transition-colors"
                        onClick={() => setTotalAmount(amount)}
                      >
                        ₦{amount.toFixed(2)}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground mt-2">No suggested amounts available.</p>
              )}
            </div>
          )}

           {/* Step 4: Limit Amount */}
           {step === 4 && (
            <div className="py-4">
              <Label htmlFor="limit-amount">Limit Amount</Label>
              <Input
                id="limit-amount"
                type="number"
                className="mt-2"
                placeholder="Enter limit amount"
                value={limitAmount || ""}
                onChange={(e) => setLimitAmount(parseFloat(e.target.value))}
              />
              {isLoadingSuggestions ? (
                <div className="flex gap-2 mt-2">
                  <Skeleton className="h-8 w-16 rounded-full" />
                  <Skeleton className="h-8 w-16 rounded-full" />
                </div>
              ) : suggestedLimitAmounts.length > 0 ? (
                <div className="mt-2">
                  <p className="text-sm text-muted-foreground mb-1">Suggested Limits:</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedLimitAmounts.map((amount, index) => (
                      <button
                        key={index}
                        type="button"
                        className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm font-medium hover:bg-blue-200 transition-colors"
                        onClick={() => setLimitAmount(amount)}
                      >
                        ₦{amount.toFixed(2)}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground mt-2">No suggested limits available.</p>
              )}
            </div>
          )}

          {/* Step 5: Start and End Dates */}
          {step === 5 && (
            <div className="py-4 space-y-4">
              <div>
                <Label htmlFor="start-date">Start Date</Label>
                <Input
                  id="start-date"
                  type="date"
                  className="mt-2"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="end-date">End Date</Label>
                <Input
                  id="end-date"
                  type="date"
                  className="mt-2"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          )}

          {/* Step 6: Confirmation */}
          {step === 6 && (
            <div className="py-4">
              <p className="text-muted-foreground">Let’s review your budget:</p>
              <ul className="mt-2 space-y-2">
                <li><strong>Title:</strong> {budgetTitle}</li>
                <li><strong>Name:</strong> {budgetName}</li>
                <li><strong>Total Amount:</strong> ₦{totalAmount?.toFixed(2)}</li>
                <li><strong>Limit Amount:</strong> ₦{limitAmount?.toFixed(2)}</li>
                <li><strong>Start Date:</strong> {startDate}</li>
                <li><strong>End Date:</strong> {endDate}</li>
              </ul>
            </div>
          )}

          <DialogFooter className='items-center mx-auto justify-center'>
            {step === 0 ? (
              <>
                <Button variant="outline" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleNext}>Continue</Button>
              </>
            ) : step < 6 ? (
              <>
                <Button variant="outline" onClick={handleBack}>
                  Back
                </Button>
                <Button onClick={handleNext}>Next</Button>
              </>
            ) : (
              <Button onClick={handleCreateBudget}>Create Budget</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {showExpensePrompt && newBudget  && (
        <CreateFirstExpense
        isOpen={showExpensePrompt}
        onClose={() => {
          setShowExpensePrompt(false);
          router.refresh(); // Refresh the dashboard to show the new budget
        }}
        budget={newBudget}
        />
      )}
      
    </>
  )
}
