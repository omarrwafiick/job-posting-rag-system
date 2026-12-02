export interface LoadDataServiceInterface {
    /**
     * Executes the data loading process based on the specified type and input.
     * @param type - The type of data loading operation to perform.
     * @param input - An array of input data for the loading operation.
     * @returns A promise that resolves to an array of loaded data items.
     * @throws Will throw an error if the specified type is unsupported or if the loading operation fails.
     */
    execute(type: string, input: any[]): Promise<any[]>;
}