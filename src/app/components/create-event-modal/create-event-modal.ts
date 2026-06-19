import { NgClass, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, input, output, signal } from '@angular/core';
import {
  LucideCalendarDays,
  LucideLink,
  LucideMapPin,
  LucideSmile,
  LucideVolume2,
  LucideX,
} from '@lucide/angular';
import { ServerEventItem, ServerEventRequest, ServerEventType } from '../../models/server-event.model';

type EventModalMode = 'create' | 'edit';
type EventWizardStep = 'location' | 'info' | 'review';
type DatePickerTarget = 'start' | 'end';
type TimePickerTarget = 'start' | 'end';

type CalendarDay = {
  date: string;
  day: number;
  inCurrentMonth: boolean;
  disabled: boolean;
  selected: boolean;
};

@Component({
  selector: 'app-create-event-modal',
  imports: [
    NgClass,
    NgTemplateOutlet,
    LucideCalendarDays,
    LucideLink,
    LucideMapPin,
    LucideSmile,
    LucideVolume2,
    LucideX,
  ],
  templateUrl: './create-event-modal.html',
  styles: [':host { display: contents; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateEventModal implements OnInit {
  readonly mode = input<EventModalMode>('create');
  readonly event = input<ServerEventItem | null>(null);
  readonly voiceChannels = input.required<string[]>();

  readonly closed = output<void>();
  readonly eventCreated = output<ServerEventRequest>();
  readonly eventUpdated = output<ServerEventRequest>();

  readonly title = signal('');
  readonly description = signal('');
  readonly startDate = signal('');
  readonly startTime = signal('');
  readonly endDate = signal('');
  readonly endTime = signal('');
  readonly eventType = signal<ServerEventType>('Location');
  readonly voiceChannelName = signal('');
  readonly externalUrl = signal('');
  readonly physicalLocation = signal('');
  readonly wizardStep = signal<EventWizardStep>('location');
  readonly activeDatePicker = signal<DatePickerTarget | null>(null);
  readonly activeTimePicker = signal<TimePickerTarget | null>(null);
  readonly visibleCalendarMonth = signal(this.startOfMonth(new Date()));
  readonly timeOptions = this.buildTimeOptions();
  readonly calendarDays = computed(() => this.buildCalendarDays());

  ngOnInit() {
    const event = this.event();
    const firstVoiceChannel = this.voiceChannels()[0] ?? '';

    if (!event) {
      const start = this.roundToNextQuarterHour(new Date(Date.now() + 60 * 60 * 1000));
      const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
      this.setDateTimeSignals(start, end);
      this.voiceChannelName.set(firstVoiceChannel);
      return;
    }

    this.title.set(event.title);
    this.description.set(event.description);
    this.setDateTimeSignals(
      new Date(event.startsAt),
      event.endsAt ? new Date(event.endsAt) : new Date(new Date(event.startsAt).getTime() + 2 * 60 * 60 * 1000),
    );
    this.eventType.set(event.eventType);
    this.voiceChannelName.set(event.voiceChannelName ?? firstVoiceChannel);
    this.externalUrl.set(event.externalUrl ?? '');
    this.physicalLocation.set(event.physicalLocation ?? '');
  }

  selectType(type: ServerEventType) {
    this.eventType.set(type);
  }

  selectWhere(type: 'Voice' | 'SomewhereElse') {
    this.eventType.set(type === 'Voice' ? 'Voice' : 'Location');
  }

  nextStep() {
    if (this.wizardStep() === 'location') {
      this.wizardStep.set('info');
      return;
    }

    if (this.wizardStep() === 'info' && this.infoStepValid()) {
      this.wizardStep.set('review');
    }
  }

  previousStep() {
    if (this.wizardStep() === 'review') {
      this.wizardStep.set('info');
      return;
    }

    if (this.wizardStep() === 'info') {
      this.wizardStep.set('location');
    }
  }

  updateSignal(event: Event, update: (value: string) => void) {
    const target = event.target;

    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) {
      update(target.value);
    }
  }

  toggleDatePicker(target: DatePickerTarget) {
    if (this.activeDatePicker() === target) {
      this.activeDatePicker.set(null);
      return;
    }

    this.activeTimePicker.set(null);
    this.activeDatePicker.set(target);
    const selectedDate = target === 'start' ? this.startDate() : this.endDate();
    this.visibleCalendarMonth.set(this.startOfMonth(this.parseDateOnly(selectedDate) ?? new Date()));
  }

  toggleTimePicker(target: TimePickerTarget) {
    if (this.activeTimePicker() === target) {
      this.activeTimePicker.set(null);
      return;
    }

    this.activeDatePicker.set(null);
    this.activeTimePicker.set(target);
  }

  selectDate(date: string) {
    const target = this.activeDatePicker();

    if (!target || this.dateDisabled(date)) {
      return;
    }

    if (target === 'start') {
      this.startDate.set(date);

      if (this.combinedEndDate() <= this.combinedStartDate()) {
        const nextEnd = new Date(this.combinedStartDate().getTime() + 2 * 60 * 60 * 1000);
        this.endDate.set(this.dateValue(nextEnd));
        this.endTime.set(this.timeValue(nextEnd));
      }
    } else {
      this.endDate.set(date);
    }

    this.activeDatePicker.set(null);
  }

  selectTime(target: TimePickerTarget, time: string) {
    if (target === 'start') {
      this.startTime.set(time);

      if (this.combinedEndDate() <= this.combinedStartDate()) {
        const nextEnd = new Date(this.combinedStartDate().getTime() + 2 * 60 * 60 * 1000);
        this.endDate.set(this.dateValue(nextEnd));
        this.endTime.set(this.timeValue(nextEnd));
      }
    } else {
      this.endTime.set(time);
    }

    this.activeTimePicker.set(null);
  }

  previousMonth() {
    const previous = new Date(this.visibleCalendarMonth());
    previous.setMonth(previous.getMonth() - 1);

    if (previous >= this.minMonth()) {
      this.visibleCalendarMonth.set(previous);
    }
  }

  nextMonth() {
    const next = new Date(this.visibleCalendarMonth());
    next.setMonth(next.getMonth() + 1);

    if (next <= this.maxMonth()) {
      this.visibleCalendarMonth.set(next);
    }
  }

  saveEvent() {
    if (!this.formValid()) {
      return;
    }

    const request: ServerEventRequest = {
      title: this.title().trim(),
      description: this.description().trim(),
      startsAt: this.combinedStartDate().toISOString(),
      endsAt: this.combinedEndDate().toISOString(),
      eventType: this.eventType(),
      voiceChannelName: this.eventType() === 'Voice' ? this.voiceChannelName() : null,
      externalUrl: this.eventType() === 'External' ? this.externalUrl().trim() : null,
      physicalLocation: this.eventType() === 'Location' ? this.physicalLocation().trim() : null,
    };

    if (this.mode() === 'edit') {
      this.eventUpdated.emit(request);
      return;
    }

    this.eventCreated.emit(request);
  }

  protected formValid() {
    return this.infoStepValid();
  }

  protected nextDisabled() {
    return this.wizardStep() === 'info' && !this.infoStepValid();
  }

  protected primaryButtonText() {
    if (this.wizardStep() !== 'review') {
      return 'Next';
    }

    return this.mode() === 'edit' ? 'Save Changes' : 'Create Event';
  }

  protected selectedWhereLabel() {
    return this.eventType() === 'Voice' ? 'Voice Channel' : 'Somewhere Else';
  }

  protected selectedLocationText() {
    if (this.eventType() === 'Voice') {
      return this.voiceChannelName() || 'Voice channel';
    }

    if (this.eventType() === 'External') {
      return this.externalUrl().trim() || 'External link';
    }

    return this.physicalLocation().trim() || 'In-person location';
  }

  protected formattedStartDate() {
    return this.formatDateLabel(this.startDate());
  }

  protected formattedEndDate() {
    return this.formatDateLabel(this.endDate());
  }

  protected formattedStartTime() {
    return this.formatTimeLabel(this.startTime());
  }

  protected formattedEndTime() {
    return this.formatTimeLabel(this.endTime());
  }

  protected visibleCalendarLabel() {
    return this.visibleCalendarMonth().toLocaleDateString([], {
      month: 'long',
      year: 'numeric',
    }).toUpperCase();
  }

  protected canGoPreviousMonth() {
    return this.visibleCalendarMonth() > this.minMonth();
  }

  protected canGoNextMonth() {
    return this.visibleCalendarMonth() < this.maxMonth();
  }

  protected stepIs(step: EventWizardStep) {
    return this.wizardStep() === step;
  }

  protected submitOrContinue() {
    if (this.wizardStep() === 'review') {
      this.saveEvent();
      return;
    }

    this.nextStep();
  }

  protected infoStepValid() {
    if (!this.title().trim() || !this.startDate() || !this.startTime() || !this.endDate() || !this.endTime()) {
      return false;
    }

    if (this.combinedEndDate() <= this.combinedStartDate()) {
      return false;
    }

    if (this.eventType() === 'Voice') {
      return !!this.voiceChannelName();
    }

    if (this.eventType() === 'External') {
      return /^https?:\/\/.+/i.test(this.externalUrl().trim());
    }

    return !!this.physicalLocation().trim();
  }

  private setDateTimeSignals(start: Date, end: Date) {
    this.startDate.set(this.dateValue(start));
    this.startTime.set(this.timeValue(start));
    this.endDate.set(this.dateValue(end));
    this.endTime.set(this.timeValue(end));
    this.visibleCalendarMonth.set(this.startOfMonth(start));
  }

  private combinedStartDate() {
    return this.combineDateTime(this.startDate(), this.startTime());
  }

  private combinedEndDate() {
    return this.combineDateTime(this.endDate(), this.endTime());
  }

  private combineDateTime(date: string, time: string) {
    return new Date(`${date}T${time}:00`);
  }

  private buildTimeOptions() {
    const options: string[] = [];

    for (let hour = 0; hour < 24; hour += 1) {
      for (let minute = 0; minute < 60; minute += 15) {
        options.push(`${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`);
      }
    }

    return options;
  }

  private buildCalendarDays(): CalendarDay[] {
    const month = this.visibleCalendarMonth();
    const firstDay = this.startOfMonth(month);
    const gridStart = new Date(firstDay);
    gridStart.setDate(firstDay.getDate() - firstDay.getDay());
    const selectedDate = this.activeDatePicker() === 'end' ? this.endDate() : this.startDate();

    return Array.from({ length: 42 }, (_, index) => {
      const day = new Date(gridStart);
      day.setDate(gridStart.getDate() + index);
      const date = this.dateValue(day);

      return {
        date,
        day: day.getDate(),
        inCurrentMonth: day.getMonth() === month.getMonth(),
        disabled: this.dateDisabled(date),
        selected: date === selectedDate,
      };
    });
  }

  private dateDisabled(date: string) {
    const value = this.parseDateOnly(date);

    if (!value) {
      return true;
    }

    return value < this.minDate() || value > this.maxDate();
  }

  private minDate() {
    return this.startOfDay(new Date());
  }

  private maxDate() {
    const today = new Date();
    return new Date(today.getFullYear() + 1, today.getMonth() + 1, 0);
  }

  private minMonth() {
    return this.startOfMonth(this.minDate());
  }

  private maxMonth() {
    return this.startOfMonth(this.maxDate());
  }

  private startOfDay(date: Date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  private startOfMonth(date: Date) {
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }

  private parseDateOnly(value: string) {
    if (!value) {
      return null;
    }

    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  private dateValue(date: Date) {
    return [
      date.getFullYear(),
      (date.getMonth() + 1).toString().padStart(2, '0'),
      date.getDate().toString().padStart(2, '0'),
    ].join('-');
  }

  private timeValue(date: Date) {
    return [
      date.getHours().toString().padStart(2, '0'),
      date.getMinutes().toString().padStart(2, '0'),
    ].join(':');
  }

  private roundToNextQuarterHour(date: Date) {
    const rounded = new Date(date);
    const minutes = rounded.getMinutes();
    const nextQuarter = Math.ceil(minutes / 15) * 15;
    rounded.setMinutes(nextQuarter, 0, 0);
    return rounded;
  }

  private formatDateLabel(value: string) {
    const date = this.parseDateOnly(value);

    if (!date) {
      return '';
    }

    return date.toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  protected formatTimeLabel(value: string) {
    if (!value) {
      return '';
    }

    const [hour, minute] = value.split(':').map(Number);
    const date = new Date();
    date.setHours(hour, minute, 0, 0);
    return date.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
  }
}
