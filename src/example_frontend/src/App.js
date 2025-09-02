import { html, render } from 'lit-html';
import { example_backend } from 'declarations/example_backend';
import ContractService from './contractService.js';
import logo from './logo2.svg';

class App {
  greeting = '';
  walletAddress = '';
  counterValue = '0';
  isLoading = false;
  contractService = new ContractService();

  constructor() {
    this.#render();
  }

  #handleSubmit = async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    this.greeting = await example_backend.greet(name);
    this.#render();
  };

  #handleConnectWallet = async (e) => {
    e.preventDefault();
    this.isLoading = true;
    this.#render();
    
    try {
      const address = await this.contractService.connectWallet();
      this.walletAddress = address;
      await this.#updateCounterValue();
      
      // Listen to contract events
      this.contractService.listenToEvents((incrementAmount) => {
        console.log(`Counter incremented by ${incrementAmount}`);
        this.#updateCounterValue();
      });
    } catch (error) {
      alert(`Error connecting wallet: ${error.message}`);
    } finally {
      this.isLoading = false;
      this.#render();
    }
  };

  #handleIncrement = async (e) => {
    e.preventDefault();
    this.isLoading = true;
    this.#render();
    
    try {
      await this.contractService.increment();
      await this.#updateCounterValue();
    } catch (error) {
      alert(`Error incrementing: ${error.message}`);
    } finally {
      this.isLoading = false;
      this.#render();
    }
  };

  #handleIncrementBy = async (e) => {
    e.preventDefault();
    const amount = document.getElementById('incrementAmount').value;
    if (!amount || amount <= 0) {
      alert('Please enter a positive number');
      return;
    }
    
    this.isLoading = true;
    this.#render();
    
    try {
      await this.contractService.incrementBy(parseInt(amount));
      await this.#updateCounterValue();
    } catch (error) {
      alert(`Error incrementing by amount: ${error.message}`);
    } finally {
      this.isLoading = false;
      this.#render();
    }
  };

  #updateCounterValue = async () => {
    try {
      this.counterValue = await this.contractService.getCounterValue();
      this.#render();
    } catch (error) {
      console.error('Error updating counter value:', error);
    }
  };

  #render() {
    let body = html`
      <main>
        <img src="${logo}" alt="DFINITY logo" />
        <br />
        <br />
        
        <!-- ICP Backend Section -->
        <section class="icp-section">
          <h2>ICP Backend Interaction</h2>
          <form action="#" id="icp-form">
            <label for="name">Enter your name: &nbsp;</label>
            <input id="name" alt="Name" type="text" />
            <button type="submit" ?disabled=${this.isLoading}>Click Me!</button>
          </form>
          <div id="greeting">${this.greeting}</div>
        </section>

        <hr />

        <!-- Ethereum Contract Section -->
        <section class="ethereum-section">
          <h2>Sepolia Counter Contract</h2>
          
          ${!this.walletAddress ? html`
            <div class="wallet-connection">
              <p>Connect your MetaMask wallet to interact with the Counter contract on Sepolia</p>
              <button @click=${this.#handleConnectWallet} ?disabled=${this.isLoading}>
                ${this.isLoading ? 'Connecting...' : 'Connect Wallet'}
              </button>
            </div>
          ` : html`
            <div class="wallet-info">
              <p><strong>Wallet Connected:</strong> ${this.walletAddress}</p>
              <p><strong>Current Counter Value:</strong> ${this.counterValue}</p>
            </div>
            
            <div class="contract-actions">
              <button @click=${this.#handleIncrement} ?disabled=${this.isLoading}>
                ${this.isLoading ? 'Processing...' : 'Increment (+1)'}
              </button>
              
              <div class="increment-by">
                <input 
                  id="incrementAmount" 
                  type="number" 
                  placeholder="Enter amount" 
                  min="1"
                  ?disabled=${this.isLoading}
                />
                <button @click=${this.#handleIncrementBy} ?disabled=${this.isLoading}>
                  ${this.isLoading ? 'Processing...' : 'Increment By Amount'}
                </button>
              </div>
            </div>
          `}
        </section>
      </main>
    `;
    render(body, document.getElementById('root'));
    
    // Add event listeners
    const icpForm = document.getElementById('icp-form');
    if (icpForm) {
      icpForm.addEventListener('submit', this.#handleSubmit);
    }
  }
}

export default App;
