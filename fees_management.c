#include <stdio.h>

struct Fee {
    char student_name[50];
    char father_name[50];
    float amount;
};

void saveToFile(struct Fee f) {
    FILE *file = fopen("fees.txt", "a");

    if (file == NULL) {
        printf("Error opening file!\n");
        return;
    }

    fprintf(file, "%s %s %.2f\n",
            f.student_name,
            f.father_name,
            f.amount);

    fclose(file);
}

int main() {
    struct Fee f;

    FILE *input = fopen("fees.txt", "r");

    if (input == NULL) {
        printf("No input file found!\n");
        return 0;
    }

    fscanf(input, "%s %s %f",
           f.student_name,
           f.father_name,
           &f.amount);

    fclose(input);

    saveToFile(f);

    return 0;
}