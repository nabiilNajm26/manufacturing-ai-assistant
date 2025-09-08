# Manufacturing AI Assistant

Aplikasi chatbot AI untuk analisis data produksi manufaktur yang fokus pada predictive maintenance dan quality control. Dibangun menggunakan Next.js, TypeScript, dan Tailwind CSS dengan kemampuan RAG (Retrieval-Augmented Generation) untuk memberikan insights berbasis data produksi real-time.

## Fitur Utama

### Predictive Maintenance
Sistem analisis prediktif yang membantu menjadwalkan maintenance optimal berdasarkan data sensor seperti vibration level, temperature, dan historical maintenance records. Dapat memprediksi potential failure dan memberikan rekomendasi action plan.

### Quality Control Analytics  
Monitoring defect rate secara real-time dengan analisis root cause untuk common defects. Sistem ini membantu identify pattern dalam quality issues dan memberikan suggestion untuk improvement.

### Production Optimization
Dashboard analytics untuk monitoring production output, efficiency metrics, dan bottleneck identification. Membantu optimize throughput dan reduce downtime.

### Anomaly Detection
Deteksi dini untuk anomali dalam production line menggunakan pattern recognition. Sistem dapat identify deviasi dari normal operating parameters sebelum terjadi critical failure.

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **AI/ML**: LangChain integration ready, OpenAI API compatible
- **Deployment**: Vercel/Railway ready

## Getting Started

### Prerequisites
- Node.js 18+
- npm atau yarn

### Installation

Clone repository:
```bash
git clone https://github.com/nabiilNajm26/manufacturing-ai-assistant.git
cd manufacturing-ai-assistant
```

Install dependencies:
```bash
npm install
```

Run development server:
```bash
npm run dev
```

Buka browser dan akses http://localhost:3000

### Build untuk Production

```bash
npm run build
npm start
```

## Arsitektur Sistem

Aplikasi menggunakan arsitektur modular dengan separation antara UI components, business logic, dan data processing:

- **Chat Interface**: Real-time messaging dengan typing indicators
- **API Layer**: RESTful endpoints untuk chat processing
- **Data Processing**: Manufacturing data simulation dengan real metrics
- **RAG Pipeline**: Ready untuk integration dengan vector database dan LLM

## Use Cases

### Manufacturing Line Monitoring
Monitoring dua production line (A dan B) dengan metrics:
- Output rate (units/hour)
- Defect percentage
- Temperature dan vibration sensors
- Maintenance schedule tracking

### Predictive Analytics
- Risk scoring untuk setiap production line
- Time-to-failure estimation
- Maintenance recommendation berdasarkan historical data
- Cost-benefit analysis untuk preventive vs reactive maintenance

### Quality Improvement
- Defect pattern analysis
- Root cause identification
- Process optimization suggestions
- Quality metrics trending

## Roadmap

Future enhancements:
- Integration dengan real IoT sensors
- Machine learning models untuk anomaly detection
- Historical data visualization dengan charts
- Multi-language support
- Export reports ke PDF/Excel
- Integration dengan ERP systems

## Contributing

Project ini open untuk contributions. Untuk contribute:
1. Fork repository
2. Create feature branch
3. Commit changes
4. Push ke branch
5. Open pull request

## License

MIT License - bebas digunakan untuk personal maupun commercial use.

## Contact

Nabil Najmudin - nabiil.najm266@gmail.com

Project Link: https://github.com/nabiilNajm26/manufacturing-ai-assistant
