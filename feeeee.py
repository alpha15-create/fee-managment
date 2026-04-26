import tkinter as tk
from tkinter import messagebox
import os

FILE = "fees.txt"

# Ensure file has heading
if not os.path.exists(FILE):
    with open(FILE, "w") as f:
        f.write("Name Father Amount\n")

# -------- ADD --------
def add_record():
    name = entry_name.get()
    father = entry_father.get()
    amount = entry_amount.get()

    with open(FILE, "a") as f:
        f.write(f"{name} {father} {amount}\n")

    messagebox.showinfo("Success", "Record Added!")
    clear_fields()
    view_records()

# -------- VIEW --------
def view_records():
    listbox.delete(0, tk.END)
    with open(FILE, "r") as f:
        for line in f:
            listbox.insert(tk.END, line.strip())

# -------- DELETE --------
def delete_record():
    selected = listbox.curselection()
    if not selected:
        return

    index = selected[0]

    with open(FILE, "r") as f:
        lines = f.readlines()

    # Keep heading + all except selected
    with open(FILE, "w") as f:
        for i, line in enumerate(lines):
            if i != index:
                f.write(line)

    view_records()

# -------- EDIT --------
def edit_record():
    selected = listbox.curselection()
    if not selected:
        return

    index = selected[0]

    with open(FILE, "r") as f:
        lines = f.readlines()

    # Replace selected line
    lines[index] = f"{entry_name.get()} {entry_father.get()} {entry_amount.get()}\n"

    with open(FILE, "w") as f:
        f.writelines(lines)

    view_records()

# -------- CLEAR --------
def clear_fields():
    entry_name.delete(0, tk.END)
    entry_father.delete(0, tk.END)
    entry_amount.delete(0, tk.END)

# -------- GUI --------
root = tk.Tk()
root.title("Fee Management System")
root.geometry("800x400")

tk.Label(root, text="Student Name").pack()
entry_name = tk.Entry(root)
entry_name.pack()

tk.Label(root, text="Father Name").pack()
entry_father = tk.Entry(root)
entry_father.pack()

tk.Label(root, text="Amount").pack()
entry_amount = tk.Entry(root)
entry_amount.pack()

tk.Button(root, text="Add", command=add_record).pack(pady=5)
tk.Button(root, text="Edit", command=edit_record).pack(pady=5)
tk.Button(root, text="Delete", command=delete_record).pack(pady=5)
tk.Button(root, text="View", command=view_records).pack(pady=5)

listbox = tk.Listbox(root, width=50)
listbox.pack(pady=10)

root.mainloop()