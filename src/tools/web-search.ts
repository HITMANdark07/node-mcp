import { MCPTool, MCPToolResult } from '@/types';
import axios from 'axios';
import * as cheerio from 'cheerio';

/**
 * Web Search Tool
 * Searches the web and extracts content from web pages
 */
export const webSearchTool: MCPTool = {
  name: 'web_search',
  description: 'Searches the web for information and extracts content from web pages',
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'The search query to look up on the web'
      },
      url: {
        type: 'string',
        description: 'Optional: Direct URL to fetch content from (if provided, query is ignored)'
      },
      maxResults: {
        type: 'number',
        description: 'Maximum number of search results to return (default: 5)',
        default: 5
      },
      extractContent: {
        type: 'boolean',
        description: 'Whether to extract and return the actual content from web pages (default: true)',
        default: true
      }
    },
    required: ['query']
  },
  execute: async (input: { 
    query: string; 
    url?: string; 
    maxResults?: number; 
    extractContent?: boolean 
  }): Promise<MCPToolResult> => {
    try {
      const { query, url, maxResults = 5, extractContent = true } = input;

      if (url) {
        // Direct URL fetch
        return await fetchWebPage(url, extractContent);
      } else {
        // Web search using DuckDuckGo (no API key required)
        return await performWebSearch(query, maxResults, extractContent);
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred during web search'
      };
    }
  }
};

/**
 * Fetch content from a direct URL
 */
async function fetchWebPage(url: string, extractContent: boolean): Promise<MCPToolResult> {
  try {
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    if (extractContent) {
      const $ = cheerio.load(response.data);
      
      // Remove script and style elements
      $('script, style, nav, footer, header, aside').remove();
      
      // Extract main content
      const title = $('title').text().trim();
      const description = $('meta[name="description"]').attr('content') || '';
      const content = $('main, article, .content, .post, .entry, body')
        .first()
        .text()
        .replace(/\s+/g, ' ')
        .trim()
        .substring(0, 2000); // Limit content length

      return {
        success: true,
        data: {
          url,
          title,
          description,
          content,
          fetchedAt: new Date().toISOString()
        }
      };
    } else {
      return {
        success: true,
        data: {
          url,
          status: response.status,
          contentLength: response.data.length,
          fetchedAt: new Date().toISOString()
        }
      };
    }
  } catch (error) {
    return {
      success: false,
      error: `Failed to fetch URL: ${error instanceof Error ? error.message : 'Unknown error'}`
    };
  }
}

/**
 * Perform web search using DuckDuckGo instant answer API
 */
async function performWebSearch(
  query: string, 
  maxResults: number, 
  extractContent: boolean
): Promise<MCPToolResult> {
  try {
    // Use DuckDuckGo instant answer API
    const searchUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
    
    const response = await axios.get(searchUrl, {
      timeout: 10000,
      headers: {
        'User-Agent': 'MCP-WebSearch-Tool/1.0'
      }
    });

    const data = response.data;
    const results: any[] = [];

    // Extract instant answer
    if (data.Abstract) {
      results.push({
        type: 'instant_answer',
        title: data.Heading || 'Instant Answer',
        url: data.AbstractURL || '',
        content: data.Abstract,
        source: data.AbstractSource || 'DuckDuckGo'
      });
    }

    // Extract related topics
    if (data.RelatedTopics && data.RelatedTopics.length > 0) {
      data.RelatedTopics.slice(0, maxResults - results.length).forEach((topic: any) => {
        if (topic.Text && topic.FirstURL) {
          results.push({
            type: 'related_topic',
            title: topic.Text.split(' - ')[0] || 'Related Topic',
            url: topic.FirstURL,
            content: topic.Text,
            source: 'DuckDuckGo'
          });
        }
      });
    }

    // Extract definitions
    if (data.Definition) {
      results.push({
        type: 'definition',
        title: `Definition: ${data.Heading || query}`,
        url: data.DefinitionURL || '',
        content: data.Definition,
        source: data.DefinitionSource || 'DuckDuckGo'
      });
    }

    // If we have URLs and extractContent is true, fetch content from top results
    if (extractContent && results.length > 0) {
      const urlsToFetch = results
        .filter(result => result.url && result.url.startsWith('http'))
        .slice(0, 3); // Limit to 3 URLs to avoid too many requests

      for (const result of urlsToFetch) {
        try {
          const pageResult = await fetchWebPage(result.url, true);
          if (pageResult.success) {
            result.extractedContent = pageResult.data;
          }
        } catch (error) {
          // Continue with other URLs if one fails
          console.warn(`Failed to extract content from ${result.url}:`, error);
        }
      }
    }

    return {
      success: true,
      data: {
        query,
        results,
        totalResults: results.length,
        searchedAt: new Date().toISOString(),
        searchEngine: 'DuckDuckGo'
      }
    };
  } catch (error) {
    return {
      success: false,
      error: `Web search failed: ${error instanceof Error ? error.message : 'Unknown error'}`
    };
  }
}

/**
 * Alternative web search using a simple web scraping approach
 * This can be used as a fallback or for specific use cases
 */
export const webScrapeTool: MCPTool = {
  name: 'web_scrape',
  description: 'Scrapes content from a specific web page URL',
  inputSchema: {
    type: 'object',
    properties: {
      url: {
        type: 'string',
        description: 'The URL to scrape content from'
      },
      selector: {
        type: 'string',
        description: 'Optional CSS selector to extract specific content (default: extracts main content)',
        default: 'main, article, .content, .post, .entry, body'
      },
      maxLength: {
        type: 'number',
        description: 'Maximum length of extracted content in characters (default: 2000)',
        default: 2000
      }
    },
    required: ['url']
  },
  execute: async (input: { 
    url: string; 
    selector?: string; 
    maxLength?: number 
  }): Promise<MCPToolResult> => {
    try {
      const { url, selector = 'main, article, .content, .post, .entry, body', maxLength = 2000 } = input;
      
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      const $ = cheerio.load(response.data);
      
      // Remove unwanted elements
      $('script, style, nav, footer, header, aside, .advertisement, .ads').remove();
      
      // Extract content using selector
      const title = $('title').text().trim();
      const description = $('meta[name="description"]').attr('content') || '';
      const content = $(selector)
        .first()
        .text()
        .replace(/\s+/g, ' ')
        .trim()
        .substring(0, maxLength);

      return {
        success: true,
        data: {
          url,
          title,
          description,
          content,
          contentLength: content.length,
          scrapedAt: new Date().toISOString()
        }
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to scrape URL: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
};
