/**
 * GI Crop Traceability DApp
 * Enhanced Web3 Integration for Agricultural Supply Chain
 */

class TraceabilityApp {
  constructor() {
      this.web3 = null;
      this.contract = null;
      this.account = null;
      this.networkId = null;
      this.isInitialized = false;
      
      // Contract configuration
      this.contractConfig = {
          address: null, // Will be set after deployment
          abi: null,     // Will be loaded from JSON
          gasLimit: 6000000,
          gasPrice: null // Will be estimated
      };
      
      // UI Elements
      this.elements = {
          connectionStatus: document.getElementById('connectionStatus'),
          walletInfo: document.getElementById('walletInfo'),
          accountAddress: document.getElementById('accountAddress'),
          form: document.getElementById('traceabilityForm'),
          submitBtn: document.getElementById('submitBtn'),
          progressFill: document.getElementById('progressFill'),
          notification: document.getElementById('notification')
      };
      
      // Form validation rules
      this.validationRules = {
          farmerId: { min: 1, required: true },
          batchId: { min: 1, required: true },
          certificateId: { min: 1, required: true },
          latitude: { pattern: /^-?([1-8]?[0-9]\.{1}\d{1,6}|90\.{1}0{1,6})$/ },
          longitude: { pattern: /^-?([1]?[0-7][0-9]\.{1}\d{1,6}|180\.{1}0{1,6})$/ },
          traceUrl: { pattern: /^https?:\/\/.+/ }
      };
      
      // Bind methods
      this.handleSubmit = this.handleSubmit.bind(this);
      this.handleAccountChange = this.handleAccountChange.bind(this);
      this.handleNetworkChange = this.handleNetworkChange.bind(this);
  }

  /**
   * Initialize the application
   */
  async init() {
      try {
          this.showStatus('connecting', 'Initializing Web3 Connection...');
          this.updateProgress(10);
          
          await this.initWeb3();
          this.updateProgress(30);
          
          await this.loadContract();
          this.updateProgress(60);
          
          await this.setupEventListeners();
          this.updateProgress(80);
          
          this.setupFormValidation();
          this.updateProgress(100);
          
          this.isInitialized = true;
          this.showStatus('connected', 'Web3 Connected Successfully');
          this.elements.form.style.display = 'block';
          
          console.log('🚀 Traceability App initialized successfully');
          
      } catch (error) {
          console.error('❌ Initialization failed:', error);
          this.showStatus('error', `Initialization failed: ${error.message}`);
      }
  }

  /**
   * Initialize Web3 connection
   */
  async initWeb3() {
      if (typeof window.ethereum !== 'undefined') {
          try {
              // Request account access
              const accounts = await window.ethereum.request({
                  method: 'eth_requestAccounts'
              });
              
              // Initialize Web3
              this.web3 = new Web3(window.ethereum);
              this.account = accounts[0];
              
              // Get network info
              this.networkId = await this.web3.eth.net.getId();
              
              // Update UI
              this.elements.accountAddress.textContent = this.formatAddress(this.account);
              this.elements.walletInfo.style.display = 'block';
              
              // Setup account change listener
              window.ethereum.on('accountsChanged', this.handleAccountChange);
              window.ethereum.on('chainChanged', this.handleNetworkChange);
              
              console.log('✅ Web3 initialized:', {
                  account: this.account,
                  networkId: this.networkId
              });
              
          } catch (error) {
              throw new Error('User denied account access or connection failed');
          }
      } else {
          throw new Error('No Ethereum provider detected. Please install MetaMask.');
      }
  }

  /**
   * Load smart contract
   */
  async loadContract() {
      try {
          // Try to load contract from JSON file
          const response = await fetch('Traceability.json');
          if (response.ok) {
              const contractData = await response.json();
              this.contractConfig.abi = contractData.abi;
              
              // Get contract address from networks
              const networkData = contractData.networks[this.networkId];
              if (networkData) {
                  this.contractConfig.address = networkData.address;
              } else {
                  console.warn('⚠️ Contract not deployed on current network');
              }
          } else {
              throw new Error('Contract JSON file not found');
          }
          
          // Initialize contract instance if address available
          if (this.contractConfig.address && this.contractConfig.abi) {
              this.contract = new this.web3.eth.Contract(
                  this.contractConfig.abi,
                  this.contractConfig.address
              );
              console.log('✅ Contract loaded:', this.contractConfig.address);
          } else {
              // Use mock contract for demo
              console.log('🔄 Using mock contract for demo');
              this.setupMockContract();
          }
          
      } catch (error) {
          console.warn('⚠️ Contract loading failed, using mock:', error.message);
          this.setupMockContract();
      }
  }

  /**
   * Setup mock contract for demo purposes
   */
  setupMockContract() {
      this.contract = {
          methods: {
              initializeCropData: (...args) => ({
                  send: async (options) => {
                      // Simulate transaction delay
                      await new Promise(resolve => setTimeout(resolve, 3000));
                      
                      // Generate mock transaction hash
                      const mockTxHash = '0x' + Math.random().toString(16).substr(2, 64);
                      
                      return {
                          transactionHash: mockTxHash,
                          blockNumber: Math.floor(Math.random() * 1000000),
                          gasUsed: Math.floor(Math.random() * 500000) + 100000,
                          status: true
                      };
                  },
                  estimateGas: async (options) => 500000
              })
          }
      };
  }

  /**
   * Setup event listeners
   */
  async setupEventListeners() {
      // Form submission
      if (this.elements.form) {
          this.elements.form.addEventListener('submit', this.handleSubmit);
      }
      
      // Real-time form validation
      const inputs = this.elements.form.querySelectorAll('input, select');
      inputs.forEach(input => {
          input.addEventListener('blur', () => this.validateField(input));
          input.addEventListener('input', () => this.clearFieldError(input));
      });
      
      // Auto-generate transaction hash placeholder
      const txHashField = document.getElementById('txHash');
      if (txHashField) {
          txHashField.value = 'Will be generated after submission';
      }
  }

  /**
   * Setup form validation
   */
  setupFormValidation() {
      // Set default dates
      const today = new Date().toISOString().split('T')[0];
      const harvestDate = document.getElementById('harvestDate');
      const issueDate = document.getElementById('issueDate');
      const processDate = document.getElementById('processDate');
      
      if (harvestDate) harvestDate.max = today;
      if (issueDate) issueDate.max = today;
      if (processDate) processDate.max = today;
      
      // Auto-generate batch and certificate IDs
      document.getElementById('batchId').value = this.generateId('batch');
      document.getElementById('certificateId').value = this.generateId('cert');
      document.getElementById('qrHash').value = this.generateHash('QR');
  }

  /**
   * Handle form submission
   */
  async handleSubmit(event) {
      event.preventDefault();
      
      if (!this.isInitialized) {
          this.showNotification('error', 'App not initialized. Please refresh and try again.');
          return;
      }
      
      const submitBtn = this.elements.submitBtn;
      const originalText = submitBtn.innerHTML;
      
      try {
          // Disable submit button
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<div class="loading-spinner"></div> Processing Transaction...';
          
          // Collect and validate form data
          const formData = this.collectFormData();
          const validationErrors = this.validateFormData(formData);
          
          if (validationErrors.length > 0) {
              throw new Error('Validation failed:\n' + validationErrors.join('\n'));
          }
          
          // Estimate gas
          this.showNotification('info', 'Estimating gas costs...');
          const gasEstimate = await this.estimateGas(formData);
          
          // Confirm transaction with user
          const confirmed = await this.confirmTransaction(formData, gasEstimate);
          if (!confirmed) {
              throw new Error('Transaction cancelled by user');
          }
          
          // Execute transaction
          this.showNotification('info', 'Submitting to blockchain...');
          const receipt = await this.executeTransaction(formData);
          
          // Update transaction hash in form
          document.getElementById('txHash').value = receipt.transactionHash;
          
          // Show success message
          this.showNotification('success', 
              `✅ Transaction successful!\nBlock: ${receipt.blockNumber}\nGas Used: ${receipt.gasUsed.toLocaleString()}`
          );
          
          // Log transaction details
          console.log('🎉 Transaction successful:', receipt);
          
          // Reset form after success
          setTimeout(() => {
              if (confirm('Transaction successful! Would you like to reset the form for a new entry?')) {
                  this.resetForm();
              }
          }, 2000);
          
      } catch (error) {
          console.error('❌ Transaction failed:', error);
          this.showNotification('error', `Transaction failed: ${error.message}`);
      } finally {
          // Re-enable submit button
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
      }
  }

  /**
   * Collect form data
   */
  collectFormData() {
      const form = this.elements.form;
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      
      // Convert numeric fields
      data.farmerId = parseInt(data.farmerId) || 0;
      data.batchId = parseInt(data.batchId) || 0;
      data.certificateId = parseInt(data.certificateId) || 0;
      
      console.log('📋 Form data collected:', data);
      return data;
  }

  /**
   * Validate form data
   */
  validateFormData(data) {
      const errors = [];
      
      // Required field validation
      const requiredFields = [
          'farmerId', 'name', 'region', 'cropType', 'latitude', 'longitude',
          'batchId', 'harvestDate', 'quality', 'parameter1', 'value1',
          'parameter2', 'value2', 'reportHash', 'certificateId', 'certifiedBy',
          'issueDate', 'complianceStatus', 'date', 'location', 'qrHash', 'traceUrl'
      ];
      
      requiredFields.forEach(field => {
          if (!data[field] || data[field].toString().trim() === '') {
              errors.push(`${field} is required`);
          }
      });
      
      // Numeric validation
      if (data.farmerId <= 0) errors.push('Farmer ID must be positive');
      if (data.batchId <= 0) errors.push('Batch ID must be positive');
      if (data.certificateId <= 0) errors.push('Certificate ID must be positive');
      
      // Date validation
      const today = new Date();
      const harvestDate = new Date(data.harvestDate);
      const issueDate = new Date(data.issueDate);
      
      if (harvestDate > today) errors.push('Harvest date cannot be in the future');
      if (issueDate > today) errors.push('Issue date cannot be in the future');
      
      // URL validation
      if (data.traceUrl && !data.traceUrl.match(/^https?:\/\/.+/)) {
          errors.push('Traceability URL must be a valid HTTP/HTTPS URL');
      }
      
      // Coordinate validation
      if (data.latitude && !this.validationRules.latitude.pattern.test(data.latitude)) {
          errors.push('Invalid latitude format');
      }
      if (data.longitude && !this.validationRules.longitude.pattern.test(data.longitude)) {
          errors.push('Invalid longitude format');
      }
      
      return errors;
  }

  /**
   * Estimate gas for transaction
   */
  async estimateGas(formData) {
      try {
          const gasEstimate = await this.contract.methods.initializeCropData(
              formData.farmerId,
              formData.name,
              formData.region,
              formData.cropType,
              formData.latitude,
              formData.longitude,
              formData.batchId,
              formData.harvestDate,
              formData.quality,
              formData.parameter1,
              formData.value1,
              formData.parameter2,
              formData.value2,
              formData.reportHash,
              formData.certificateId,
              formData.certifiedBy,
              formData.issueDate,
              formData.complianceStatus,
              formData.date,
              formData.location,
              formData.qrHash,
              formData.traceUrl,
              'placeholder' // txHash will be updated after transaction
          ).estimateGas({ from: this.account });
          
          return Math.floor(gasEstimate * 1.2); // Add 20% buffer
      } catch (error) {
          console.warn('⚠️ Gas estimation failed, using default:', error);
          return this.contractConfig.gasLimit;
      }
  }

  /**
   * Confirm transaction with user
   */
  async confirmTransaction(formData, gasEstimate) {
      const gasPrice = await this.web3.eth.getGasPrice();
      const estimatedCost = this.web3.utils.fromWei(
          (BigInt(gasEstimate) * BigInt(gasPrice)).toString(),
          'ether'
      );
      
      const message = `
Confirm Transaction Details:
• Batch ID: ${formData.batchId}
• Farmer: ${formData.name}
• Crop: ${formData.cropType}
• Estimated Gas: ${gasEstimate.toLocaleString()}
• Estimated Cost: ${parseFloat(estimatedCost).toFixed(6)} ETH

Proceed with transaction?`;
      
      return confirm(message);
  }

  /**
   * Execute blockchain transaction
   */
  async executeTransaction(formData) {
      const gasPrice = await this.web3.eth.getGasPrice();
      
      const receipt = await this.contract.methods.initializeCropData(
          formData.farmerId,
          formData.name,
          formData.region,
          formData.cropType,
          formData.latitude,
          formData.longitude,
          formData.batchId,
          formData.harvestDate,
          formData.quality,
          formData.parameter1,
          formData.value1,
          formData.parameter2,
          formData.value2,
          formData.reportHash,
          formData.certificateId,
          formData.certifiedBy,
          formData.issueDate,
          formData.complianceStatus,
          formData.date,
          formData.location,
          formData.qrHash,
          formData.traceUrl,
          'placeholder' // Will be updated with actual hash
      ).send({
          from: this.account,
          gas: this.contractConfig.gasLimit,
          gasPrice: gasPrice
      });
      
      return receipt;
  }

  /**
   * Handle account changes
   */
  handleAccountChange(accounts) {
      if (accounts.length === 0) {
          this.showStatus('error', 'Please connect your wallet');
          this.elements.form.style.display = 'none';
          this.elements.walletInfo.style.display = 'none';
      } else {
          this.account = accounts[0];
          this.elements.accountAddress.textContent = this.formatAddress(this.account);
          this.showNotification('info', 'Account changed successfully');
      }
  }

  /**
   * Handle network changes
   */
  handleNetworkChange(chainId) {
      this.showNotification('info', 'Network changed. Reloading...');
      setTimeout(() => window.location.reload(), 1500);
  }

  /**
   * Validate individual field
   */
  validateField(field) {
      const value = field.value.trim();
      const fieldName = field.name;
      let isValid = true;
      let errorMessage = '';
      
      // Required field check
      if (field.required && !value) {
          isValid = false;
          errorMessage = 'This field is required';
      }
      
      // Custom validation rules
      if (value && this.validationRules[fieldName]) {
          const rule = this.validationRules[fieldName];
          
          if (rule.min && parseFloat(value) < rule.min) {
              isValid = false;
              errorMessage = `Value must be at least ${rule.min}`;
          }
          
          if (rule.pattern && !rule.pattern.test(value)) {
              isValid = false;
              errorMessage = 'Invalid format';
          }
      }
      
      // Update field appearance
      if (isValid) {
          field.style.borderColor = '#28a745';
          this.removeFieldError(field);
      } else {
          field.style.borderColor = '#dc3545';
          this.showFieldError(field, errorMessage);
      }
      
      return isValid;
  }

  /**
   * Show field error
   */
  showFieldError(field, message) {
      this.removeFieldError(field);
      const errorDiv = document.createElement('div');
      errorDiv.className = 'field-error';
      errorDiv.style.color = '#dc3545';
      errorDiv.style.fontSize = '0.8rem';
      errorDiv.style.marginTop = '5px';
      errorDiv.textContent = message;
      field.parentNode.appendChild(errorDiv);
  }

  /**
   * Remove field error
   */
  removeFieldError(field) {
      const existingError = field.parentNode.querySelector('.field-error');
      if (existingError) {
          existingError.remove();
      }
  }

  /**
   * Clear field error on input
   */
  clearFieldError(field) {
      field.style.borderColor = '#e9ecef';
      this.removeFieldError(field);
  }

  /**
   * Show status message
   */
  showStatus(type, message) {
      const statusEl = this.elements.connectionStatus;
      statusEl.className = `status-indicator ${type}`;
      
      let icon = '';
      switch (type) {
          case 'connecting':
              icon = '<div class="loading-spinner"></div>';
              break;
          case 'connected':
              icon = '<i class="fas fa-check-circle"></i>';
              break;
          case 'error':
              icon = '<i class="fas fa-exclamation-triangle"></i>';
              break;
      }
      
      statusEl.innerHTML = `${icon}<span>${message}</span>`;
  }

  /**
   * Show notification
   */
  showNotification(type, message) {
      const notification = this.elements.notification;
      notification.className = `notification ${type}`;
      notification.textContent = message;
      notification.classList.add('show');
      
      setTimeout(() => {
          notification.classList.remove('show');
      }, 5000);
  }

  /**
   * Update progress bar
   */
  updateProgress(percentage) {
      this.elements.progressFill.style.width = `${percentage}%`;
  }

  /**
   * Format address for display
   */
  formatAddress(address) {
      return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  }

  /**
   * Generate random ID
   */
  generateId(prefix) {
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 1000);
      return parseInt(`${timestamp.toString().slice(-6)}${random}`);
  }

  /**
   * Generate hash
   */
  generateHash(prefix) {
      return `${prefix}_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }

  /**
   * Reset form
   */
  resetForm() {
      this.elements.form.reset();
      this.setupFormValidation();
      this.updateProgress(0);
      
      // Clear all field errors
      const errorElements = this.elements.form.querySelectorAll('.field-error');
      errorElements.forEach(error => error.remove());
      
      // Reset field styles
      const inputs = this.elements.form.querySelectorAll('input, select');
      inputs.forEach(input => {
          input.style.borderColor = '#e9ecef';
      });
      
      this.showNotification('info', 'Form reset successfully');
  }

  /**
   * Get network name
   */
  getNetworkName(networkId) {
      const networks = {
          1: 'Ethereum Mainnet',
          3: 'Ropsten Testnet',
          4: 'Rinkeby Testnet',
          5: 'Goerli Testnet',
          42: 'Kovan Testnet',
          137: 'Polygon Mainnet',
          80001: 'Polygon Mumbai',
          5777: 'Ganache Local'
      };
      return networks[networkId] || `Network ${networkId}`;
  }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const app = new TraceabilityApp();
  app.init().catch(console.error);
  
  // Make app globally available for debugging
  window.traceabilityApp = app;
});

// Handle page unload
window.addEventListener('beforeunload', () => {
  if (window.ethereum) {
      window.ethereum.removeAllListeners();
  }
});