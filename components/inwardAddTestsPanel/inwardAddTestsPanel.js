$(document).ready(function(){
    $('.showRequestOnCancel').on('click', function() {
        var formEl = $('#newSampleForm')[0];
        if (formEl) {
            formEl.reset();
        }
        $('#newSampleTypeSelect').val('').trigger('change');
        $('#editRequestPanel').show();
        $('#addTestsPanel').hide();
        $('#newServicePanel').hide();
        $('#newParameterPanel').hide();
        $('#selectParameterPanel').hide();
        $('#newSamplePanel').hide();
        $('#sampleImagePanel').hide();
        $('#allRequestPanel').hide();
        $('#addTests_sampleSelectListInput').hide();
        $('#sampleSelectListInput').hide();
        $('#selectSingleParameterSampleInput').hide();
    });
    $('#addTests_saveBtn').on('click', function() {
        JSUTIL.startSpinner();
        $('#addTests_newRequestLineItemsForm').attr('action', '/lb/add_tests_json?id=' + currentRequestId);
        JSUTIL.callAJAXFormPost('addTests_newRequestLineItemsForm', callbackAfterAddTests);
    });
    $('#addTests_serviceSelectList').on('change', function() {
        let currentSelection = $(this).val();
        if(currentSelection && currentSelection.length === 1) {
            JSUTIL.startSpinner();
            var postUrl = JSUTIL.getUrl('/lb/services/service_testmethods?id=' + currentSelection[0]);
            JSUTIL.callAJAXGet(postUrl, addTests_getServiceTestMethodCallback, null);
        }
    });
});
function callbackAfterAddTests(response){
    console.log(response);
    JSUTIL.startSpinner();
    location.reload();
}
function addTests_getServiceTestMethodCallback(response) {
    console.info(response);
    $("#addTests_testMethodSelectList").empty();
    $("#addTests_testMethodSelectList").append('<option value="">--none--</option>');
    var innerHtml = '';
    $.each(response, function(i, val) {
        innerHtml += '<option value="' + val.id + '">' + val.name + '</option>';
    });
    $("#addTests_testMethodSelectList").append(innerHtml);
}