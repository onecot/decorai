# Decorai: Final Test Presentation Outline & Script

## Presentation Structure (10-15 minutes)

### Slide 1: Title Slide (1 minute)
- **Visual**: Decorai logo + tagline
- **Script**: 
  - "Good morning/afternoon, I'm [Your Name] and I'll be presenting Decorai - an AI-powered interior design application that transforms how people visualize and plan their living spaces."
  - "Today I'll cover our problem statement, solution, technology, business model, and live demonstration."

### Slide 2: Problem Statement (2 minutes)
- **Visual**: Before photo of cluttered/outdated room + thought bubble with "What if I could see this redesigned?"
- **Script**:
  - "Choosing new furniture or redesigning a room is risky and expensive. Studies show 65% of home decor purchases end in returns because items don't fit the space or style as expected."
  - "Traditional interior designers cost $150-$500 per hour, putting professional design out of reach for most consumers."
  - "Current visualization tools require professional skills or produce low-quality results that don't help with confident decision-making."
  - "The core problem: Consumers lack accessible, affordable ways to visualize design changes before committing to purchases."

### Slide 3: Our Solution (2 minutes)
- **Visual**: Side-by-side before/after room transformation from the app
- **Script**:
  - "Decorai solves this by putting AI-powered interior design in everyone's pocket."
  - "Users simply upload a photo of their room, select their preferred style (room type, theme, color palette), and our AI generates a realistic redesign in seconds."
  - "We then show personalized furniture recommendations with direct purchase links, so users can shop the look immediately."
  - "Key benefits: Zero risk visualization, instant inspiration, shoppable results, and professional-quality output at a fraction of the cost."

### Slide 4: How It Works - The 3-Step Process (3 minutes)
- **Visual**: Three numbered boxes showing the workflow with icons
- **Script**:
  - "Our solution follows a simple three-step workflow:"
  - "**Step 1: Upload & Name** - Users take or upload a photo of their room and give their project a name. We save this locally so nothing is lost if they get interrupted."
  - "**Step 2: Configure & Customize** - Users select their room type (living room, bedroom, workspace), choose from 5 design themes (Japandi, Korean Cozy, Indochine, Modern Minimalist, Luxury), pick a color palette, and set quality preferences."
  - "**Step 3: Generate & Shop** - Our AI analyzes the room and preferences to generate a stunning redesign. We simultaneously fetch matching furniture from our curated database, displaying both the before/after comparison and shoppable product recommendations with prices and direct links."
  - "Users can save their favorite designs to their profile for future reference or sharing."

### Slide 5: Technology Deep Dive (3 minutes)
- **Visual**: Architecture diagram showing frontend, backend, AI service, and database
- **Script**:
  - "Built on a modern, scalable tech stack:"
  - "**Frontend**: React 19 with TypeScript and Vite for fast, type-safe development"
  - "**Backend**: Supabase providing authentication, PostgreSQL database, file storage, and enterprise-grade Row Level Security"
  - "**AI Generation**: External Python service (hosted on Colab/Kaggle) accessed via secure ngrok tunnel"
  - "**Key Innovations**:"
  - "  - localStorage persistence for draft protection"
  - "  - Sophisticated prompt engineering that respects AI model limitations"
  - "  - User-scoped private image storage with signed URLs"
  - "  - Responsive design working across mobile and desktop"
  - "  - Internationalization support (English/Vietnamese)"
  - "  - Modular service architecture for easy maintenance and expansion"

### Slide 6: AI Technology Spotlight (2 minutes)
- **Visual**: Diagram showing prompt construction process
- **Script**:
  - "Our AI integration is where the magic happens:"
  - "**Smart Prompt Building**: We don't just send raw preferences - we construct optimized prompts using a 'sandwich' technique: [Quality Tags] + [Product Descriptions] + [Room Type] + [Theme] + [Color Palette]"
  - "**Context Awareness**: The AI understands it's generating an interior redesign, not just any image, leading to more coherent and useful results"
  - "**Robust Error Handling**: Health checks, timeout management, and clear error messages ensure reliability despite external service dependencies"
  - "**Continuous Improvement**: Our prompt structure is based on proven techniques from professional AI image generation workflows"
  - "This approach gives us professional-quality results while working within the constraints of publicly available AI models."

### Slide 7: Business Model & Market Opportunity (2 minutes)
- **Visual**: TAM/SAM/SOM pyramid or revenue stream icons
- **Script**:
  - "The global interior design market is valued at over $150 billion and growing."
  - "Our addressable market includes the 60% of homeowners who undertake DIY decor projects annually."
  - "**Revenue Streams**:"
  - "  1. **Subscription Tiers**: Basic/Advance/Premium plans with varying monthly design limits"
  - "  2. **Affiliate Commissions**: Earn percentage on furniture sold through our recommendations"
  - "  3. **Premium Features**: High-resolution exports, unlimited designs, advanced customization"
  - "  4. **Future B2B**: Tools for professional designers and furniture brand partnerships"
  - "Our unit economics are favorable with low marginal costs per additional design generation."

### Slide 8: Competitive Advantage (2 minutes)
- **Visual**: Comparison matrix showing Decorai vs competitors
- **Script**:
  - "Compared to alternatives, Decorai offers unique advantages:"
  - "  **vs. Traditional Designers**: 1/100th the cost, instant results, no scheduling needed"
  - "  **vs. General AI Image Tools**: Purpose-built for interior design with contextual understanding"
  - "  **vs. Mood Board Apps**: Generates realistic photorealistic outputs, not just collages"
  - "  **vs. Furniture Retailer Apps**: Works with any room photo, not just their catalog items"
  - "  **vs. 3D Design Software**: No learning curve, works with 2D photos only"
  - "Our combination of accessibility, specificity, and AI-powered generation creates a unique market position."

### Slide 9: Live Demo (3 minutes)
- **Visual**: Phone/laptop showing the app in action
- **Script** (Narrate as you demo):
  - "Let me show you how it works in practice:"
  - 1. *Upload a room photo* (show ProjectStep1)
  - 2. *Select design preferences* (show ProjectStep2 - choose living room, Japandi theme, warm wood palette)
  - 3. *Watch AI generate* (show ProjectStep3 - point out loading states, then reveal before/after)
  - 4. *Show product recommendations* (highlight furniture list with prices and links)
  - 5. *Demonstrate save functionality* (click save, show confirmation)
  - 6. *Show design history* (navigate to profile to see saved design)
  - "Notice how seamless the experience is - from photo to shoppable redesign in under 2 minutes."

### Slide 10: Traction & Future Roadmap (1 minute)
- **Visual**: Roadmap timeline or metrics dashboard
- **Script**:
  - "Current Status: Fully functional MVP with core features implemented"
  - "Next Steps:"
  - "  - Short-term: Improve AI reliability with fallback systems, add more design themes"
  - "  - Medium-term: Implement iterative refinement, add AR visualization preview"
  - "  - Long-term: Build proprietary AI models, professional designer toolkit, contractor marketplace"
  - "We're excited about the path ahead and the opportunity to make beautiful homes accessible to everyone."

### Slide 11: Q&A / Thank You (1 minute)
- **Visual**: Thank you message + contact information
- **Script**: "Thank you for your time. I'm happy to take any questions you might have about Decorai, our technology, or our vision for the future of home design."

---

## Detailed Speaker Notes

### Technical Points to Emphasize
- **Type Safety**: How TypeScript prevents runtime errors in our complex state management
- **Security**: How Supabase RLS ensures users can only access their own data
- **Performance**: Why we chose Vite over Webpack for faster development builds
- **Responsiveness**: Our mobile-first approach that works on all devices
- **Internationalization**: How we built language support in from the start

### Business Points to Emphasize
- **Market Validation**: Reference to growing DIY home improvement market
- **Unit Economics**: Low cost per generation vs. high perceived value
- **Scalability**: How architecture handles growth from 100 to 100k users
- **Defensibility**: Combination of specialized AI prompts + curated product data + UX
- **Monetization Clarity**: Clear paths to revenue without compromising user experience

### Demo Tips
- Have a sample room photo ready to upload
- Pre-select a configuration that works well (e.g., living room + Japandi + warm wood)
- Narrate what's happening during AI generation ("The AI is now analyzing your room and applying the Japandi style principles...")
- Point out specific details in the before/after that show quality improvement
- Show how product prices are displayed in local currency (VND)
- Demonstrate the copy-to-clippet functionality for furniture lists
- Show the saved design in profile with proper image loading

### Anticipated Questions & Answers

**Q: How accurate is the AI generation compared to the actual room?**
A: Our AI focuses on style transformation rather than exact dimensional accuracy. It preserves the basic layout and architectural elements from your photo while applying the requested style, theme, and color changes. For precise measurements, we recommend using the generated design as inspiration and consulting measurements separately.

**Q: What happens if the AI service is down?**
A: We have built-in health checking that detects service issues immediately. Users receive clear error messages with guidance on checking their .env configuration or trying again later. The rest of the app (browsing saved designs, etc.) remains fully functional.

**Q: How do you handle different lighting conditions in photos?**
A: Our AI model has been trained on diverse lighting conditions and attempts to preserve the overall lighting ambiance while applying style transformations. For best results, we recommend well-lit photos without extreme shadows or highlights.

**Q: Can users upload their own furniture for recommendations?**
A: Currently, we work with our curated product database, but this is an excellent feature request for future development. Users can always save their designs and manually source similar items.

**Q: How is user data protected and what are your privacy policies?**
A: All user data is stored in Supabase with industry-standard encryption. Images are stored privately in user-scoped folders, and we implement strict Row Level Security policies ensuring users can only access their own data. We do not sell personal data to third parties.

**Q: What's your plan for expanding beyond the current 5 themes?**
A: We designed our theme system to be easily extensible. Adding new themes requires: 1) Adding to the TypeScript enum, 2) Adding theme images to assets, 3) Updating the theme prompts in aiService.ts, and 4) Adding the theme to the selection UI in ProjectStep2. We plan to add 2-3 new themes per quarter based on user feedback and trend analysis.

**Q: How do you ensure the furniture recommendations are actually available for purchase?**
A: We maintain affiliate relationships with major furniture retailers and regularly verify product availability and pricing. Our product database is updated monthly to remove discontinued items and add new arrivals. All affiliate links go directly to the retailer's product page.

---

## Technical Demo Checklist

Before presenting, verify:
- [ ] AI service is running and accessible (check .env VITE_AI_API_URL)
- [ ] Sample room photo is available for upload
- [ ] Local development server is running (npm run dev)
- [ ] Browser console shows no errors
- [ ] AI generation completes successfully in demo
- [ ] Product recommendations appear correctly
- [ ] Save functionality works and shows in profile
- [ ] Responsive design works on mobile view
- [ ] Language toggle functions correctly
- [ ] Theme selection works properly
- [ ] Navigation between steps functions correctly
- [ ] No broken links or missing images

## Presentation Materials Checklist

- [ ] Laptop/charger
- [ ] HDMI/adapter for external display if needed
- [ ] Clicker for slide advancement (optional)
- [ ] Water bottle
- [ ] Notes or outline (this document)
- [ ] Backup of presentation on USB drive
- [ ] Contact information for follow-up questions