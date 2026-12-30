
import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  CircuitBoard,
  Cpu,
  Search,
  Zap,
  Cable,
  GitBranch,
} from 'lucide-react'

type Category =
  | 'Passive'
  | 'Semiconductor'
  | 'Electromechanical'
  | 'Microcontroller'
  | 'Sensor'
  | 'Output'
  | 'Prototyping'

type Specification = {
  label: string
  value: string
}

type Connection = {
  from: string
  to: string
  signal: string
}

type ComponentItem = {
  id: string
  name: string
  category: Category
  symbol: string
  description: string
  function: string
  specifications: Specification[]
  applications: string[]
  notes: string
  connections?: Connection[]
  diagramNote?: string
}

const components: ComponentItem[] = [
  {
    id: 'resistor',
    name: 'Resistor',
    category: 'Passive',
    symbol: '─[ ]─',
    description: 'A resistor limits the flow of electrical current in a circuit.',
    function:
      'Resistors create a voltage drop when current flows through them. They are commonly used to limit current, divide voltage, and establish signal levels.',
    specifications: [
      { label: 'Unit', value: 'Ohm (Ω)' },
      { label: 'Common values', value: '220 Ω, 330 Ω, 1 kΩ, 10 kΩ' },
      { label: 'Power rating', value: '¼ W, ½ W, 1 W and higher' },
      { label: 'Tolerance', value: 'Often ±1% or ±5%' },
    ],
    applications: [
      'LED current limiting',
      'Voltage divider circuits',
      'Pull-up and pull-down circuits',
      'Signal conditioning',
    ],
    notes:
      'Choose a resistance value and power rating appropriate for the circuit.',
  },
  {
    id: 'capacitor',
    name: 'Capacitor',
    category: 'Passive',
    symbol: '─| |─',
    description: 'A capacitor stores energy in an electric field.',
    function:
      'Capacitors resist sudden changes in voltage. They are used for filtering, smoothing, timing, and temporary energy storage.',
    specifications: [
      { label: 'Unit', value: 'Farad (F)' },
      { label: 'Common values', value: '100 nF, 1 µF, 10 µF, 100 µF' },
      { label: 'Voltage rating', value: 'Maximum rated operating voltage' },
      { label: 'Types', value: 'Ceramic, electrolytic, film' },
    ],
    applications: [
      'Power supply smoothing',
      'Noise filtering',
      'Signal coupling',
      'Timing circuits',
    ],
    notes:
      'Electrolytic capacitors are polarized. Connect their positive and negative terminals correctly.',
  },
  {
    id: 'inductor',
    name: 'Inductor',
    category: 'Passive',
    symbol: '─∿∿∿─',
    description: 'An inductor stores energy in a magnetic field.',
    function:
      'An inductor resists changes in current. Its behavior is important in filters, converters, and switching power supplies.',
    specifications: [
      { label: 'Unit', value: 'Henry (H)' },
      { label: 'Common values', value: '1 µH, 10 µH, 100 µH, 1 mH' },
      { label: 'Current rating', value: 'Maximum rated current' },
      { label: 'Types', value: 'Air core, ferrite core, iron core' },
    ],
    applications: [
      'DC-DC converters',
      'Power supply filters',
      'Radio frequency circuits',
      'Energy storage',
    ],
    notes:
      'Check current and saturation ratings when selecting an inductor for a power circuit.',
  },
  {
    id: 'potentiometer',
    name: 'Potentiometer',
    category: 'Passive',
    symbol: '─[ ]─ ↗',
    description: 'An adjustable resistor with three terminals.',
    function:
      'Its movable wiper changes the resistance between the wiper and either end terminal. It can also be used as an adjustable voltage divider.',
    specifications: [
      { label: 'Unit', value: 'Ohm (Ω)' },
      { label: 'Common values', value: '1 kΩ, 10 kΩ, 100 kΩ' },
      { label: 'Terminals', value: 'Two ends and a wiper' },
      { label: 'Types', value: 'Rotary, slide, trimmer' },
    ],
    applications: [
      'Adjustable voltage dividers',
      'Volume controls',
      'Sensor calibration',
      'Analog input experiments',
    ],
    notes:
      'The center terminal is usually the wiper. Verify the terminal arrangement for the specific part.',
    connections: [
      { from: 'End terminal 1', to: 'GND', signal: 'Low reference' },
      { from: 'Wiper', to: 'Analog input', signal: 'Variable voltage' },
      { from: 'End terminal 2', to: 'VCC', signal: 'High reference' },
    ],
    diagramNote:
      'Conceptual voltage-divider wiring. Check the potentiometer rating and the microcontroller input voltage.',
  },
  {
    id: 'led',
    name: 'LED',
    category: 'Semiconductor',
    symbol: '─|>|─ ↗',
    description: 'A light-emitting diode produces light when current flows forward.',
    function:
      'An LED converts electrical energy into light. It is polarized and normally requires current limiting.',
    specifications: [
      { label: 'Typical forward voltage', value: 'About 1.8–3.3 V, depending on type' },
      { label: 'Current', value: 'Check the specific LED datasheet' },
      { label: 'Polarity', value: 'Anode (+) and cathode (−)' },
      { label: 'Types', value: 'Red, green, blue, white, RGB' },
    ],
    applications: [
      'Status indicators',
      'Display systems',
      'Lighting',
      'Optical signaling',
    ],
    notes:
      'Use an appropriate current-limiting resistor. Forward voltage and recommended current vary by LED.',
    connections: [
      { from: 'GPIO output', to: 'Resistor', signal: 'Current-limited output' },
      { from: 'Resistor', to: 'LED anode', signal: 'Positive side' },
      { from: 'LED cathode', to: 'GND', signal: 'Return path' },
    ],
    diagramNote:
      'Conceptual GPIO LED circuit. Confirm the GPIO current limit and calculate the resistor value.',
  },
  {
    id: 'diode',
    name: 'Diode',
    category: 'Semiconductor',
    symbol: '─|>|─',
    description: 'A diode allows current to flow primarily in one direction.',
    function:
      'A diode conducts when forward-biased and blocks current when reverse-biased, within its rated limits.',
    specifications: [
      { label: 'Forward voltage', value: 'Depends on diode type and current' },
      { label: 'Maximum current', value: 'Specified in datasheet' },
      { label: 'Reverse voltage', value: 'Maximum rated reverse voltage' },
      { label: 'Types', value: 'Rectifier, signal, Schottky, Zener' },
    ],
    applications: [
      'AC-to-DC rectification',
      'Reverse polarity protection',
      'Signal detection',
      'Voltage regulation',
    ],
    notes:
      'Check polarity, forward current, and reverse voltage ratings before using a diode.',
  },
  {
    id: 'bjt',
    name: 'BJT Transistor',
    category: 'Semiconductor',
    symbol: 'NPN / PNP',
    description: 'A transistor uses base current to control collector current.',
    function:
      'BJTs can operate as electronic switches or amplifiers. Common types are NPN and PNP.',
    specifications: [
      { label: 'Terminals', value: 'Base, collector, emitter' },
      { label: 'Types', value: 'NPN and PNP' },
      { label: 'Current gain', value: 'hFE, varies by device and conditions' },
      { label: 'Voltage rating', value: 'Check collector-emitter rating' },
    ],
    applications: [
      'Electronic switching',
      'Signal amplification',
      'Driver circuits',
      'Oscillators',
    ],
    notes:
      'Pin arrangements differ between transistor models. Always check the manufacturer datasheet.',
  },
  {
    id: 'mosfet',
    name: 'MOSFET',
    category: 'Semiconductor',
    symbol: 'G D S',
    description: 'A MOSFET is a voltage-controlled transistor.',
    function:
      'A voltage applied to the gate controls current through the drain-source path.',
    specifications: [
      { label: 'Terminals', value: 'Gate, drain, source' },
      { label: 'Types', value: 'N-channel and P-channel' },
      { label: 'Key specification', value: 'RDS(on)' },
      { label: 'Other ratings', value: 'Gate voltage, drain current, power' },
    ],
    applications: [
      'Motor control',
      'LED drivers',
      'Power conversion',
      'Digital switching',
    ],
    notes:
      'A logic-level MOSFET is designed for lower gate-drive voltages. Check RDS(on) at the intended gate voltage.',
  },
  {
    id: 'ic',
    name: 'Integrated Circuit',
    category: 'Semiconductor',
    symbol: '┌ IC ┐',
    description: 'An integrated circuit contains multiple electronic components on one chip.',
    function:
      'An IC performs a specific electronic function. It may contain amplifiers, logic gates, timers, processors, or other circuits.',
    specifications: [
      { label: 'Package', value: 'DIP, SOIC, QFN, and others' },
      { label: 'Supply voltage', value: 'Depends on the IC' },
      { label: 'Pin count', value: 'Varies by device' },
      { label: 'Documentation', value: 'Manufacturer datasheet' },
    ],
    applications: [
      'Microcontrollers',
      'Signal processing',
      'Logic circuits',
      'Power management',
    ],
    notes:
      'An IC pinout and operating limits are device-specific. Use its datasheet before connecting it.',
  },
  {
    id: 'switch',
    name: 'Switch',
    category: 'Electromechanical',
    symbol: '─o/ o─',
    description: 'A switch opens or closes an electrical connection.',
    function:
      'A switch controls whether current can flow through a circuit. Different switches provide different contact arrangements.',
    specifications: [
      { label: 'Common types', value: 'SPST, SPDT, DPDT' },
      { label: 'Contact rating', value: 'Maximum voltage and current' },
      { label: 'Operation', value: 'Toggle, pushbutton, slide' },
      { label: 'State', value: 'Normally open or normally closed' },
    ],
    applications: [
      'Power control',
      'User input',
      'Mode selection',
      'Limit detection',
    ],
    notes:
      'Check the switch contact rating and whether its normal state is open or closed.',
  },

  // MICROCONTROLLERS

  {
    id: 'arduino-uno',
    name: 'Arduino Uno R3',
    category: 'Microcontroller',
    symbol: 'UNO',
    description: 'A beginner-friendly development board based on the ATmega328P microcontroller.',
    function:
      'The Arduino Uno runs programs that read inputs, process information, and control electronic outputs.',
    specifications: [
      { label: 'Microcontroller', value: 'ATmega328P' },
      { label: 'Operating logic', value: '5 V' },
      { label: 'Digital I/O', value: '14 pins' },
      { label: 'Analog inputs', value: '6 pins' },
      { label: 'PWM outputs', value: '6 pins' },
      { label: 'Clock speed', value: '16 MHz' },
    ],
    applications: [
      'Beginner electronics projects',
      'Sensor experiments',
      'LED control',
      'Robotics prototypes',
    ],
    notes:
      'Uno R3 GPIO uses 5 V logic. Do not apply more than the board specifications allow to its input pins. This entry describes the classic Uno R3, not every Uno revision.',
    connections: [
      { from: '5V', to: 'Sensor VCC', signal: 'Power, if sensor supports 5 V' },
      { from: 'GND', to: 'Sensor GND', signal: 'Common ground' },
      { from: 'Digital pin', to: 'Sensor signal', signal: 'Digital communication' },
    ],
    diagramNote:
      'Generic Uno sensor connection. Choose an actual pin in your sketch and verify the sensor voltage requirements.',
  },
  {
    id: 'arduino-nano',
    name: 'Arduino Nano (Classic)',
    category: 'Microcontroller',
    symbol: 'NANO',
    description: 'A compact Arduino development board using the ATmega328P.',
    function:
      'The Nano provides Arduino programming and I/O in a smaller form factor for breadboard projects.',
    specifications: [
      { label: 'Microcontroller', value: 'ATmega328P' },
      { label: 'Operating logic', value: '5 V' },
      { label: 'Digital I/O', value: '14 pins' },
      { label: 'Analog inputs', value: '8 pins' },
      { label: 'Clock speed', value: '16 MHz' },
      { label: 'Connection', value: 'USB, board revision dependent' },
    ],
    applications: [
      'Breadboard prototypes',
      'Compact electronics',
      'Sensor projects',
      'Small robotics',
    ],
    notes:
      'This entry describes the classic ATmega328P Nano. Nano variants use different processors, voltages, and pinouts.',
    connections: [
      { from: '5V', to: 'Sensor VCC', signal: 'Power, if supported' },
      { from: 'GND', to: 'Sensor GND', signal: 'Common ground' },
      { from: 'D2', to: 'Digital sensor output', signal: 'Digital input example' },
    ],
    diagramNote:
      'Illustrative connection map for a classic Nano. Confirm the exact Nano model and physical pin labels.',
  },
  {
    id: 'esp32-devkit',
    name: 'ESP32 DevKit',
    category: 'Microcontroller',
    symbol: 'ESP32',
    description: 'A development board built around an ESP32 microcontroller with wireless connectivity.',
    function:
      'The ESP32 can run embedded programs, read sensors, control outputs, and communicate over Wi-Fi and Bluetooth.',
    specifications: [
      { label: 'Processor', value: 'ESP32 family; exact chip varies' },
      { label: 'GPIO logic', value: '3.3 V' },
      { label: 'Wireless', value: 'Wi-Fi and Bluetooth, model dependent' },
      { label: 'Analog inputs', value: 'ADC channels, model dependent' },
      { label: 'Programming', value: 'Arduino IDE, ESP-IDF and others' },
      { label: 'Power', value: 'Board-dependent USB or regulated supply' },
    ],
    applications: [
      'IoT projects',
      'Wireless sensor networks',
      'Home automation prototypes',
      'Remote monitoring',
    ],
    notes:
      'ESP32 GPIO is generally 3.3 V and is not 5 V tolerant. Never connect a 5 V signal directly to a GPIO pin. DevKit layouts vary by manufacturer and chip.',
    connections: [
      { from: '3V3', to: '3.3 V sensor VCC', signal: 'Regulated power' },
      { from: 'GND', to: 'Sensor GND', signal: 'Common ground' },
      { from: 'GPIO', to: 'Sensor signal', signal: '3.3 V logic' },
    ],
    diagramNote:
      'Generic ESP32 sensor wiring. Verify the GPIO number, board pin labels, and voltage compatibility for your exact board.',
  },

  // SENSORS

  {
    id: 'hc-sr04',
    name: 'HC-SR04 Ultrasonic Sensor',
    category: 'Sensor',
    symbol: 'SONAR',
    description: 'An ultrasonic module estimates distance by measuring sound-wave travel time.',
    function:
      'The module sends an ultrasonic pulse and measures the time until its echo returns.',
    specifications: [
      { label: 'Supply voltage', value: 'Typically 5 V' },
      { label: 'Measurement method', value: 'Ultrasonic time of flight' },
      { label: 'Frequency', value: 'Typically 40 kHz' },
      { label: 'Interface', value: 'Trigger and Echo' },
      { label: 'Typical range', value: 'Approximately 2–400 cm, conditions dependent' },
    ],
    applications: [
      'Obstacle detection',
      'Distance measurement',
      'Robotics',
      'Proximity experiments',
    ],
    notes:
      'The Echo output is typically 5 V. Use an appropriate voltage divider or level shifter before connecting Echo to a 3.3 V ESP32 GPIO.',
    connections: [
      { from: 'VCC', to: '5 V supply', signal: 'Module power' },
      { from: 'GND', to: 'GND', signal: 'Common ground' },
      { from: 'TRIG', to: 'Digital output', signal: 'Trigger pulse' },
      { from: 'ECHO', to: 'Level shifter / divider', signal: 'Echo output' },
    ],
    diagramNote:
      'The Echo line needs level conversion for 3.3 V-only GPIO boards such as the ESP32. The diagram is conceptual.',
  },
  {
    id: 'dht22',
    name: 'DHT22 Temperature & Humidity',
    category: 'Sensor',
    symbol: 'DHT22',
    description: 'A digital sensor that measures temperature and relative humidity.',
    function:
      'The DHT22 measures environmental conditions and sends readings through a digital data connection.',
    specifications: [
      { label: 'Supply voltage', value: 'Typically 3.3–5.5 V' },
      { label: 'Temperature range', value: '−40 to 80 °C' },
      { label: 'Humidity range', value: '0–100% RH' },
      { label: 'Interface', value: 'Single-wire digital protocol' },
      { label: 'Update rate', value: 'Approximately once every 2 seconds' },
    ],
    applications: [
      'Weather stations',
      'Room monitoring',
      'Environmental logging',
      'Greenhouse projects',
    ],
    notes:
      'Some modules include a pull-up resistor; bare sensors may require one. Observe the datasheet timing requirements.',
    connections: [
      { from: 'VCC', to: 'Compatible supply', signal: 'Power' },
      { from: 'GND', to: 'GND', signal: 'Common ground' },
      { from: 'DATA', to: 'Digital GPIO', signal: 'Digital readings' },
    ],
    diagramNote:
      'Check whether your DHT22 is a bare sensor or a breakout module before wiring.',
  },
  {
    id: 'photoresistor',
    name: 'Photoresistor (LDR)',
    category: 'Sensor',
    symbol: 'LDR',
    description: 'A light-dependent resistor changes resistance with light intensity.',
    function:
      'Its resistance generally decreases as light intensity increases. Combined with a fixed resistor, it can produce a measurable voltage.',
    specifications: [
      { label: 'Component type', value: 'Light-dependent resistor' },
      { label: 'Output', value: 'Variable resistance' },
      { label: 'Response', value: 'Depends on light level and sensor type' },
      { label: 'Interface', value: 'Voltage divider and analog input' },
    ],
    applications: [
      'Automatic lighting',
      'Light meters',
      'Day/night detection',
      'Interactive projects',
    ],
    notes:
      'An LDR is not a digital sensor by itself. Use a voltage divider to measure its changing resistance with an analog input.',
    connections: [
      { from: 'VCC', to: 'LDR', signal: 'Divider supply' },
      { from: 'LDR', to: 'Analog input node', signal: 'Variable voltage' },
      { from: 'Analog input node', to: 'Fixed resistor', signal: 'Divider junction' },
      { from: 'Fixed resistor', to: 'GND', signal: 'Ground reference' },
    ],
    diagramNote:
      'The LDR and fixed resistor form a voltage divider. Reversing their positions changes whether the reading rises or falls with light.',
  },
  {
    id: 'pir',
    name: 'PIR Motion Sensor',
    category: 'Sensor',
    symbol: 'PIR',
    description: 'A passive infrared sensor detects changes in infrared energy in its field of view.',
    function:
      'A PIR module detects movement by sensing changes in infrared radiation, commonly from people or animals.',
    specifications: [
      { label: 'Sensor type', value: 'Passive infrared' },
      { label: 'Output', value: 'Digital HIGH / LOW on common modules' },
      { label: 'Supply', value: 'Module-dependent' },
      { label: 'Adjustments', value: 'Sensitivity and delay on many modules' },
    ],
    applications: [
      'Motion-activated lighting',
      'Occupancy detection',
      'Security prototypes',
      'Interactive installations',
    ],
    notes:
      'PIR module supply voltage, output voltage, warm-up time, and pin order vary. Check the exact module documentation.',
    connections: [
      { from: 'VCC', to: 'Compatible supply', signal: 'Module power' },
      { from: 'GND', to: 'GND', signal: 'Common ground' },
      { from: 'OUT', to: 'Digital GPIO', signal: 'Motion state' },
    ],
    diagramNote:
      'Generic three-pin PIR module connection. Do not assume all PIR boards use the same pin order.',
  },
  {
    id: 'tmp36',
    name: 'TMP36 Temperature Sensor',
    category: 'Sensor',
    symbol: 'TMP36',
    description: 'An analog temperature sensor that produces a voltage related to temperature.',
    function:
      'The TMP36 outputs an analog voltage that can be read by a microcontroller ADC and converted into a temperature estimate.',
    specifications: [
      { label: 'Supply voltage', value: '2.7–5.5 V' },
      { label: 'Output', value: 'Analog voltage' },
      { label: 'Scale factor', value: '10 mV/°C' },
      { label: 'Offset', value: '500 mV at 0 °C' },
      { label: 'Temperature range', value: '−40 to 125 °C' },
    ],
    applications: [
      'Temperature monitoring',
      'Environmental projects',
      'Data logging',
      'Thermal experiments',
    ],
    notes:
      'Use the datasheet to identify the pins for the exact package and orientation. ADC reference voltage and resolution affect measurement accuracy.',
    connections: [
      { from: 'Vs', to: 'Compatible supply', signal: 'Power' },
      { from: 'VOUT', to: 'Analog input', signal: 'Temperature voltage' },
      { from: 'GND', to: 'GND', signal: 'Reference ground' },
    ],
    diagramNote:
      'Functional connection map only. Confirm the physical pin order from the TMP36 datasheet before wiring.',
  },

  // OUTPUT DEVICES

  {
    id: 'buzzer',
    name: 'Active Buzzer Module',
    category: 'Output',
    symbol: 'BUZ',
    description: 'An active buzzer produces a tone when powered.',
    function:
      'An active buzzer contains an oscillator, so applying suitable power produces an audible tone without requiring an audio-frequency signal.',
    specifications: [
      { label: 'Type', value: 'Active buzzer' },
      { label: 'Supply', value: 'Module-dependent' },
      { label: 'Control', value: 'On/off signal' },
      { label: 'Output', value: 'Sound' },
    ],
    applications: [
      'Alerts and alarms',
      'User feedback',
      'Timers',
      'Status indicators',
    ],
    notes:
      'Some buzzer modules can be driven by GPIO; others need a transistor driver. Check current requirements and polarity.',
    connections: [
      { from: 'VCC', to: 'Compatible supply', signal: 'Power' },
      { from: 'GND', to: 'GND', signal: 'Ground' },
      { from: 'IN', to: 'GPIO or driver', signal: 'Control signal' },
    ],
    diagramNote:
      'Generic active buzzer module. A bare buzzer may have different wiring and current requirements.',
  },
  {
    id: 'servo',
    name: 'SG90 Micro Servo',
    category: 'Output',
    symbol: 'SERVO',
    description: 'A small servo motor provides controlled angular positioning.',
    function:
      'A servo receives a control pulse signal and moves its output shaft toward a commanded position.',
    specifications: [
      { label: 'Type', value: 'Micro positional servo' },
      { label: 'Supply', value: 'Typically 4.8–6 V' },
      { label: 'Control', value: 'PWM-style pulse signal' },
      { label: 'Rotation', value: 'Often approximately 180°, model dependent' },
      { label: 'Connections', value: 'Power, ground, signal' },
    ],
    applications: [
      'Robotics',
      'Pan-and-tilt mechanisms',
      'Model mechanisms',
      'Mechanical prototypes',
    ],
    notes:
      'Use a suitable external supply if needed. Connect the external supply ground to the controller ground. Do not power a servo directly from a GPIO pin.',
    connections: [
      { from: 'Servo VCC', to: 'Suitable 5 V supply', signal: 'Motor power' },
      { from: 'Servo GND', to: 'Supply and controller GND', signal: 'Common ground' },
      { from: 'Servo signal', to: 'GPIO output', signal: 'Position command' },
    ],
    diagramNote:
      'Use a supply capable of handling servo startup and movement current. The signal wire does not supply motor power.',
  },
  {
    id: 'dc-motor',
    name: 'DC Motor',
    category: 'Output',
    symbol: 'M',
    description: 'A DC motor converts electrical energy into rotational motion.',
    function:
      'Current through the motor produces torque. Motor speed and direction can be controlled with suitable driver electronics.',
    specifications: [
      { label: 'Supply voltage', value: 'Motor-specific' },
      { label: 'Current', value: 'Depends on load and stall condition' },
      { label: 'Terminals', value: 'Two motor terminals' },
      { label: 'Control', value: 'Motor driver or H-bridge' },
    ],
    applications: [
      'Robotics',
      'Wheeled vehicles',
      'Mechanical projects',
      'Actuators',
    ],
    notes:
      'Do not connect a motor directly to a microcontroller GPIO. Use an appropriately rated motor driver and power supply.',
    connections: [
      { from: 'Controller GPIO', to: 'Driver input', signal: 'Control' },
      { from: 'Motor supply', to: 'Driver power input', signal: 'Motor power' },
      { from: 'Driver outputs', to: 'Motor terminals', signal: 'Motor connection' },
      { from: 'Controller GND', to: 'Driver GND', signal: 'Common reference' },
    ],
    diagramNote:
      'This is a functional motor-driver connection map, not a complete H-bridge schematic. Driver selection depends on motor voltage and current.',
  },
  {
    id: 'oled',
    name: 'SSD1306 OLED Display',
    category: 'Output',
    symbol: 'OLED',
    description: 'A small OLED display that can show text, numbers, and graphics.',
    function:
      'The display receives commands and image data from a microcontroller, commonly over I2C or SPI.',
    specifications: [
      { label: 'Controller', value: 'SSD1306' },
      { label: 'Common resolution', value: '128 × 64 pixels' },
      { label: 'Interface', value: 'I2C or SPI, module dependent' },
      { label: 'Supply', value: 'Module-dependent' },
      { label: 'Display type', value: 'Monochrome OLED' },
    ],
    applications: [
      'Sensor readouts',
      'Portable devices',
      'Project status screens',
      'Embedded interfaces',
    ],
    notes:
      'This entry describes common SSD1306 modules. Check the module interface, address, supply voltage, and logic-level compatibility.',
    connections: [
      { from: 'VCC', to: 'Compatible supply', signal: 'Power' },
      { from: 'GND', to: 'GND', signal: 'Common ground' },
      { from: 'SDA', to: 'Controller SDA', signal: 'I2C data' },
      { from: 'SCL', to: 'Controller SCL', signal: 'I2C clock' },
    ],
    diagramNote:
      'Generic I2C wiring. SDA/SCL pin locations differ between boards, and some modules have different voltage requirements.',
  },

  // PROTOTYPING

  {
    id: 'breadboard',
    name: 'Solderless Breadboard',
    category: 'Prototyping',
    symbol: 'BOARD',
    description: 'A reusable board for building temporary circuits without soldering.',
    function:
      'Internal metal clips connect groups of holes together, allowing components and jumper wires to form a circuit.',
    specifications: [
      { label: 'Connection method', value: 'Spring contacts' },
      { label: 'Common size', value: '400 or 830 tie-point boards' },
      { label: 'Power rails', value: 'Often located along the sides' },
      { label: 'Soldering', value: 'Not required' },
    ],
    applications: [
      'Circuit prototyping',
      'Arduino experiments',
      'Sensor testing',
      'Learning electronics',
    ],
    notes:
      'The center gap separates the two terminal strips. Power rail connections may be split in the middle; check continuity before use.',
    connections: [
      { from: 'Power rail (+)', to: 'Supply positive', signal: 'Power distribution' },
      { from: 'Power rail (−)', to: 'GND', signal: 'Ground distribution' },
      { from: 'Terminal strip', to: 'Component leads', signal: 'Electrical connections' },
    ],
    diagramNote:
      'This is a functional map of common breadboard connections. Internal rail layouts vary by board.',
  },
  {
    id: 'jumper-wires',
    name: 'Jumper Wires',
    category: 'Prototyping',
    symbol: 'WIRE',
    description: 'Insulated wires used to connect points in a prototype circuit.',
    function:
      'Jumper wires provide temporary electrical connections between breadboard rows, modules, and development boards.',
    specifications: [
      { label: 'Common types', value: 'Male-to-male, male-to-female, female-to-female' },
      { label: 'Common pitch', value: '2.54 mm breadboard spacing' },
      { label: 'Material', value: 'Typically copper conductor' },
      { label: 'Insulation', value: 'Flexible polymer' },
    ],
    applications: [
      'Breadboard wiring',
      'Module connections',
      'Prototyping',
      'Testing circuits',
    ],
    notes:
      'Check wire continuity and avoid loose connections. Wire colors are conventions, not guaranteed electrical functions.',
    connections: [
      { from: 'Connection point A', to: 'Connection point B', signal: 'Electrical path' },
    ],
    diagramNote:
      'A jumper wire connects two electrical points. Always verify both endpoints and the intended signal.',
  },
  {
    id: 'pushbutton',
    name: 'Tactile Pushbutton',
    category: 'Prototyping',
    symbol: 'BTN',
    description: 'A momentary switch that changes state while pressed.',
    function:
      'Pressing the button connects its contacts. It is commonly used as a digital input for microcontrollers.',
    specifications: [
      { label: 'Operation', value: 'Momentary' },
      { label: 'Contact state', value: 'Normally open, common type' },
      { label: 'Terminals', value: 'Usually four legs with paired contacts' },
      { label: 'Input mode', value: 'Pull-up or pull-down' },
    ],
    applications: [
      'User input',
      'Reset controls',
      'Menu navigation',
      'Interactive prototypes',
    ],
    notes:
      'Many four-leg tactile switches have internally paired legs. Use a pull-up or pull-down and consider software or hardware debounce.',
    connections: [
      { from: 'GPIO input', to: 'Button contact', signal: 'Digital input' },
      { from: 'Other button contact', to: 'GND', signal: 'Pressed state with pull-up' },
    ],
    diagramNote:
      'Example using an internal pull-up. The input reads HIGH when released and LOW when pressed.',
  },
]

const categories = [
  'All',
  'Passive',
  'Semiconductor',
  'Electromechanical',
  'Microcontroller',
  'Sensor',
  'Output',
  'Prototyping',
] as const

type CategoryFilter = (typeof categories)[number]

function ConnectionDiagram({
  component,
}: {
  component: ComponentItem
}) {
  if (!component.connections?.length) {
    return (
      <div className="rounded-lg border border-dashed border-[var(--color-border)] bg-[#151a20] p-4">
        <p className="text-xs leading-5 text-[var(--color-muted)]">
          No connection diagram is currently provided for this component.
          Refer to its datasheet for the exact physical pinout.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[#111820] p-4">
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent)]">
            Connection map
          </span>
          <GitBranch size={15} className="text-[var(--color-muted)]" />
        </div>

        <div className="space-y-3">
          {component.connections.map((connection, index) => (
            <div
              key={`${connection.from}-${connection.to}-${index}`}
              className="grid grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)] items-center gap-2"
            >
              <div className="min-w-0 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-3">
                <p className="break-words text-xs font-bold text-white">
                  {connection.from}
                </p>
              </div>

              <div className="flex flex-col items-center">
                <div className="h-px w-full bg-[var(--color-accent)]" />
                <ArrowUpRight
                  size={15}
                  className="text-[var(--color-accent)]"
                />
              </div>

              <div className="min-w-0 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-3">
                <p className="break-words text-xs font-bold text-white">
                  {connection.to}
                </p>
              </div>

              <div className="col-span-3 -mt-1 pl-2">
                <p className="text-[10px] text-[var(--color-muted)]">
                  {connection.signal}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {component.diagramNote && (
        <div className="rounded-lg border border-[var(--color-accent)]/20 bg-[var(--color-accent-soft)] p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent)]">
            Wiring notes
          </p>
          <p className="mt-2 text-xs leading-5 text-[var(--color-muted)]">
            {component.diagramNote}
          </p>
        </div>
      )}
    </div>
  )
}

export default function ComponentLibrary() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] =
    useState<CategoryFilter>('All')
  const [selectedId, setSelectedId] = useState('resistor')

  const filteredComponents = useMemo(() => {
    const query = search.trim().toLowerCase()

    return components.filter((item) => {
      const matchesCategory =
        activeCategory === 'All' || item.category === activeCategory

      const searchableText = [
        item.name,
        item.category,
        item.description,
        item.function,
        item.notes,
        ...item.applications,
        ...item.specifications.map(
          (specification) =>
            `${specification.label} ${specification.value}`,
        ),
        ...(item.connections ?? []).flatMap((connection) => [
          connection.from,
          connection.to,
          connection.signal,
        ]),
      ]
        .join(' ')
        .toLowerCase()

      return matchesCategory && searchableText.includes(query)
    })
  }, [search, activeCategory])

  const detailComponent = filteredComponents.find(
    (item) => item.id === selectedId,
  ) ?? filteredComponents[0]

  const categoryCount = categories.length - 1

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 md:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full border border-white/5" />

        <div className="relative z-10 max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--color-accent)]/20 bg-[var(--color-accent-soft)] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--color-accent)]">
            <BookOpen size={14} />
            Engineering reference
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">
            Component library
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--color-muted)] md:text-base">
            Explore electronic components, development boards, sensors,
            and prototyping tools. Learn how they work and how to connect them.
          </p>

          <div className="mt-6 flex flex-wrap gap-5 text-xs text-[var(--color-muted)]">
            <span className="flex items-center gap-2">
              <CircuitBoard size={15} className="text-[var(--color-accent)]" />
              {components.length} components
            </span>
            <span className="flex items-center gap-2">
              <Cpu size={15} className="text-[var(--color-accent)]" />
              {categoryCount} categories
            </span>
            <span className="flex items-center gap-2">
              <Cable size={15} className="text-[var(--color-accent)]" />
              Wiring references
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">
              Browse components
            </h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Search the library or filter by component type.
            </p>
          </div>

          <div className="relative w-full lg:max-w-sm">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-muted)]"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search components..."
              aria-label="Search components"
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] py-3 pl-10 pr-4 text-sm text-white outline-none transition-colors placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
            />
          </div>
        </div>

        <div
          className="flex flex-wrap gap-2"
          aria-label="Component categories"
        >
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
              className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                activeCategory === category
                  ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:bg-white/5 hover:text-white'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.85fr)]">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold text-[var(--color-muted)]">
                {filteredComponents.length} results
              </p>
              <p className="text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
                Select a component
              </p>
            </div>

            {filteredComponents.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {filteredComponents.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    aria-pressed={detailComponent?.id === item.id}
                    className={`group min-w-0 rounded-xl border p-4 text-left transition-all ${
                      detailComponent?.id === item.id
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-white/20 hover:bg-[var(--color-surface-raised)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-11 min-w-11 items-center justify-center rounded-lg border border-white/5 bg-[#151a20] px-2 font-mono text-xs font-bold text-[var(--color-accent)]">
                        {item.symbol}
                      </div>

                      <ArrowUpRight
                        size={16}
                        className="shrink-0 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-accent)]"
                      />
                    </div>

                    <h3 className="mt-4 font-bold text-white">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent)]">
                      {item.category}
                    </p>

                    <p className="mt-3 line-clamp-2 text-xs leading-5 text-[var(--color-muted)]">
                      {item.description}
                    </p>

                    {item.connections && (
                      <p className="mt-3 flex items-center gap-1.5 text-[10px] font-semibold text-[var(--color-accent)]">
                        <GitBranch size={12} />
                        Wiring reference available
                      </p>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
                <Search
                  size={25}
                  className="mx-auto text-[var(--color-muted)]"
                />
                <h3 className="mt-3 font-semibold text-white">
                  No components found
                </h3>
                <p className="mt-2 text-sm text-[var(--color-muted)]">
                  Try another search term or category.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setActiveCategory('All')
                  }}
                  className="mt-4 text-xs font-semibold text-[var(--color-accent)] hover:text-orange-400"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {detailComponent && (
            <aside
              className="h-fit overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
              aria-live="polite"
            >
              <div className="border-b border-[var(--color-border)] p-5 md:p-6">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                  <Zap size={13} />
                  Component details
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[var(--color-accent)]/20 bg-[var(--color-accent-soft)] px-2 font-mono text-xs font-bold text-[var(--color-accent)]">
                    {detailComponent.symbol}
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-xl font-bold text-white">
                      {detailComponent.name}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--color-muted)]">
                      {detailComponent.category}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-6 text-[var(--color-muted)]">
                  {detailComponent.description}
                </p>
              </div>

              <div className="space-y-6 p-5 md:p-6">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    How it works
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">
                    {detailComponent.function}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    Key specifications
                  </h3>

                  <div className="mt-3 divide-y divide-[var(--color-border)]">
                    {detailComponent.specifications.map((specification) => (
                      <div
                        key={specification.label}
                        className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:gap-4"
                      >
                        <span className="text-xs text-[var(--color-muted)]">
                          {specification.label}
                        </span>
                        <span className="text-xs font-semibold text-white sm:text-right">
                          {specification.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
                    <GitBranch size={14} className="text-[var(--color-accent)]" />
                    Pinout & wiring
                  </h3>
                  <ConnectionDiagram component={detailComponent} />
                </div>

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                    Common applications
                  </h3>

                  <ul className="mt-3 space-y-2">
                    {detailComponent.applications.map((application) => (
                      <li
                        key={application}
                        className="flex items-start gap-2 text-sm text-[var(--color-muted)]"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]" />
                        {application}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-[var(--color-accent)]/15 bg-[var(--color-accent-soft)] p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-accent)]">
                    Engineering note
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[var(--color-muted)]">
                    {detailComponent.notes}
                  </p>
                </div>
              </div>
            </aside>
          )}
        </div>
      </section>
    </div>
  )
}
