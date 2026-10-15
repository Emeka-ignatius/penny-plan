export default function HelpPage() {
    return (
      <div className="max-w-6xl mx-auto py-6 px-4">
        <h1 className="font-bold text-primary text-xl md:px-0 px-2 md:text-2xl mb-8">PennyPlan Tutorials</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-muted p-4 rounded-lg">
            <h2 className="text-lg font-semibold">How to create account on PennyPlan</h2>
            <video controls width="100%" className="mt-2">
              <source src="/Videos/signup.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
          <div className="bg-muted p-4 rounded-lg">
            <h2 className="text-lg font-semibold">How to Create a Budget</h2>
            <video controls width="100%" className="mt-2">
              <source src="/Videos/create_budget.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
          <div className="bg-muted p-4 rounded-lg">
            <h2 className="text-lg font-semibold">How to Log Expenses</h2>
            <video controls width="100%" className="mt-2">
              <source src="/Videos/how_to_create_an_expense.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      </div>
    );
  }