import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/Model/product-item';

@Component({
  selector: 'app-product-listing',
  templateUrl: './product-listing.component.html',
  styleUrl: './product-listing.component.scss'
})
export class ProductListingComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  
  selectedCategories: string[] = [];
  categories: string[] = [];

  brands: string[] = [
    'Tovola',
    'Sundoy', 
    'Sahoo Gifts',
    'Casterly',
    'Mainden Gifts'
  ];
  salesOptions: string[] = [
    'On Sale',
    'In Stock',
    'Out Of Stock',
    'Discount'
  ];
  ratingOptions: number[] = [5, 4, 3, 2, 1];

  minPrice: number = 0;
  maxPrice: number = 1000;
  priceRange = {
    min: 0,
    max: 1000,
    step: 10
  };

  currentPage: number = 1;
  itemsPerPage: number = 10;
  paginatedProducts: Product[] = [];
  
  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  loadProducts() {
    this.productService.getAllProducts().subscribe(products => {
      this.products = products;
      this.filteredProducts = products;
      
      // Set price range based on actual product prices
      if (products.length > 0) {
        const prices = products.map(p => p.price);
        this.priceRange.min = Math.floor(Math.min(...prices));
        this.priceRange.max = Math.ceil(Math.max(...prices));
        this.minPrice = this.priceRange.min;
        this.maxPrice = this.priceRange.max;
      }
      
      // Initialize pagination
      this.updatePaginatedProducts();
    });
  }

  loadCategories() {
    this.productService.getAllCategories().subscribe(categories => {
      this.categories = categories;
    });
  }

  getProductCount(category: string): number {
    return this.products.filter(product => product.category === category).length;
  }

  //* Handles search functionality + applies category and price filters
  filterResults(searchText: string) {
    if (!searchText) {
      this.filterProducts();
      return;
    }

    const searchLower = searchText.toLowerCase();
    const searchFiltered = this.products.filter(product => 
      product.title.toLowerCase().includes(searchLower) ||
      product.description.toLowerCase().includes(searchLower)
    );

    this.filteredProducts = searchFiltered.filter(product => {
      const categoryMatch = this.selectedCategories.length === 0 || 
        this.selectedCategories.includes(product.category);
      const priceMatch = product.price >= this.minPrice && product.price <= this.maxPrice;
      return categoryMatch && priceMatch;
    });
    
    // Reset to first page when searching
    this.currentPage = 1;
    this.updatePaginatedProducts();
  }

  filterByCategory(category: string, checked: boolean): void {
    if (checked) {
      this.selectedCategories.push(category);
    } else {
      this.selectedCategories = this.selectedCategories.filter(c => c !== category);
    }
    this.filterProducts();
  }

  filterByPrice(): void {
    this.filterProducts();
  }

  //* Handles category and price filtering
  filterProducts(): void {
    this.filteredProducts = this.products.filter(product => {
      // Category filter
      const categoryMatch = this.selectedCategories.length === 0 || 
        this.selectedCategories.includes(product.category);
      
      // Price filter
      const priceMatch = product.price >= this.minPrice && product.price <= this.maxPrice;
      
      return categoryMatch && priceMatch;
    });
    
    // Reset to first page when filtering
    this.currentPage = 1;
    this.updatePaginatedProducts();
  }

  clearAllFilters() {
    this.selectedCategories = [];
    this.minPrice = this.priceRange.min;
    this.maxPrice = this.priceRange.max;
    this.filteredProducts = [...this.products];
    this.currentPage = 1;
    this.updatePaginatedProducts();
  }

  // Pagination methods
  updatePaginatedProducts(): void {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedProducts = this.filteredProducts.slice(startIndex, endIndex);
  }

  getTotalPages(): number {
    return Math.ceil(this.filteredProducts.length / this.itemsPerPage);
  }

  getPageNumbers(): number[] {
    const totalPages = this.getTotalPages();
    const pages: number[] = [];
    
    // Show max 5 page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    // Adjust start page if we're near the end
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  getStarArray(rating: number): boolean[] {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(i <= Math.floor(rating));
    }
    return stars;
  }

  truncateTitle(title: string): string {
    return title.length > 50 ? title.substring(0, 50) + '...' : title;
  }
}
