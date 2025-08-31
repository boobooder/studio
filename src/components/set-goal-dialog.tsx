"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface SetGoalDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  currentGoal: number;
  onSetGoal: (goal: number) => void;
}

export default function SetGoalDialog({
  isOpen,
  setIsOpen,
  currentGoal,
  onSetGoal,
}: SetGoalDialogProps) {
  const [goal, setGoal] = useState(currentGoal);
  const { toast } = useToast();

  const handleSave = () => {
    const newGoal = Number(goal);
    if (isNaN(newGoal) || newGoal <= 0) {
      toast({
        title: "Invalid Goal",
        description: "Please enter a valid positive number for your goal.",
        variant: "destructive",
      });
      return;
    }
    onSetGoal(newGoal);
    setIsOpen(false);
    toast({
      title: "Goal Updated",
      description: `Your new monthly spending goal is $${newGoal.toFixed(2)}.`,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Set Monthly Spending Goal</DialogTitle>
          <DialogDescription>
            Define how much you want to spend this month. This will help you track your progress.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="goal" className="text-right">
              Goal
            </Label>
            <Input
              id="goal"
              type="number"
              value={goal}
              onChange={(e) => setGoal(Number(e.target.value))}
              className="col-span-3"
              placeholder="e.g., 2000"
            />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              Cancel
            </Button>
          </DialogClose>
          <Button type="button" onClick={handleSave}>
            Save Goal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
