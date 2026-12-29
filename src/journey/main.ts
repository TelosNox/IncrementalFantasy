import { mount } from 'svelte'
import './app.css'
import Journey from './Journey.svelte'

export default mount(Journey, { target: document.getElementById('app')! })
