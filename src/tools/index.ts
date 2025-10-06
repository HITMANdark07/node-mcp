import { MCPTool, MCPToolResult } from '@/types';
import { webSearchTool, webScrapeTool } from './web-search';

/**
 * Example tool: Calculator
 * Performs basic arithmetic operations
 */
export const calculatorTool: MCPTool = {
  name: 'calculator',
  description: 'Performs basic arithmetic operations (addition, subtraction, multiplication, division)',
  inputSchema: {
    type: 'object',
    properties: {
      operation: {
        type: 'string',
        enum: ['add', 'subtract', 'multiply', 'divide'],
        description: 'The arithmetic operation to perform'
      },
      a: {
        type: 'number',
        description: 'First number'
      },
      b: {
        type: 'number',
        description: 'Second number'
      }
    },
    required: ['operation', 'a', 'b']
  },
  execute: async (input: { operation: string; a: number; b: number }): Promise<MCPToolResult> => {
    try {
      const { operation, a, b } = input;
      let result: number;

      switch (operation) {
        case 'add':
          result = a + b;
          break;
        case 'subtract':
          result = a - b;
          break;
        case 'multiply':
          result = a * b;
          break;
        case 'divide':
          if (b === 0) {
            throw new Error('Division by zero is not allowed');
          }
          result = a / b;
          break;
        default:
          throw new Error(`Unsupported operation: ${operation}`);
      }

      return {
        success: true,
        data: {
          operation,
          operands: { a, b },
          result,
          expression: `${a} ${operation} ${b} = ${result}`
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
};

/**
 * Example tool: Text Processor
 * Processes text with various operations
 */
export const textProcessorTool: MCPTool = {
  name: 'text_processor',
  description: 'Processes text with various operations like uppercase, lowercase, reverse, word count',
  inputSchema: {
    type: 'object',
    properties: {
      text: {
        type: 'string',
        description: 'The text to process'
      },
      operation: {
        type: 'string',
        enum: ['uppercase', 'lowercase', 'reverse', 'word_count', 'char_count'],
        description: 'The text processing operation to perform'
      }
    },
    required: ['text', 'operation']
  },
  execute: async (input: { text: string; operation: string }): Promise<MCPToolResult> => {
    try {
      const { text, operation } = input;
      let result: any;

      switch (operation) {
        case 'uppercase':
          result = text.toUpperCase();
          break;
        case 'lowercase':
          result = text.toLowerCase();
          break;
        case 'reverse':
          result = text.split('').reverse().join('');
          break;
        case 'word_count':
          result = text.trim().split(/\s+/).filter(word => word.length > 0).length;
          break;
        case 'char_count':
          result = text.length;
          break;
        default:
          throw new Error(`Unsupported operation: ${operation}`);
      }

      return {
        success: true,
        data: {
          originalText: text,
          operation,
          result,
          metadata: {
            originalLength: text.length,
            processedAt: new Date().toISOString()
          }
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
};

/**
 * Example tool: Data Validator
 * Validates data against common patterns
 */
export const dataValidatorTool: MCPTool = {
  name: 'data_validator',
  description: 'Validates data against common patterns (email, phone, URL, etc.)',
  inputSchema: {
    type: 'object',
    properties: {
      data: {
        type: 'string',
        description: 'The data to validate'
      },
      type: {
        type: 'string',
        enum: ['email', 'phone', 'url', 'ip', 'uuid'],
        description: 'The type of validation to perform'
      }
    },
    required: ['data', 'type']
  },
  execute: async (input: { data: string; type: string }): Promise<MCPToolResult> => {
    try {
      const { data, type } = input;
      let isValid: boolean;
      let pattern: RegExp;

      switch (type) {
        case 'email':
          pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          isValid = pattern.test(data);
          break;
        case 'phone':
          pattern = /^\+?[\d\s\-\(\)]{10,}$/;
          isValid = pattern.test(data);
          break;
        case 'url':
          pattern = /^https?:\/\/.+/;
          isValid = pattern.test(data);
          break;
        case 'ip':
          pattern = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
          isValid = pattern.test(data);
          break;
        case 'uuid':
          pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
          isValid = pattern.test(data);
          break;
        default:
          throw new Error(`Unsupported validation type: ${type}`);
      }

      return {
        success: true,
        data: {
          data,
          type,
          isValid,
          pattern: pattern.toString(),
          validatedAt: new Date().toISOString()
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
};

// Export all tools
export const allTools: MCPTool[] = [
  calculatorTool,
  textProcessorTool,
  dataValidatorTool,
  webSearchTool,
  webScrapeTool
];
